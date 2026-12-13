<?php

declare(strict_types=1);

namespace Webconsulting\AgentNexus\Shared\Http;

use Psr\Http\Message\ServerRequestInterface;
use TYPO3\CMS\Core\Cache\CacheManager;
use TYPO3\CMS\Core\Locking\LockFactory;
use TYPO3\CMS\Core\SingletonInterface;

/**
 * Per-client fixed-window rate limiting for the public endpoints.
 *
 * Protocol buckets are independent counters, conventionally `<protocol>` for a
 * protocol's requests and `<protocol>.llm` for the tighter budget of requests
 * that reach a real model. All model buckets also share one client limit.
 * A window starts with a client's first request and
 * ends `$windowSeconds` later, however many requests follow: the entry keeps
 * its end, so counting a request never extends it.
 *
 * Protocol buckets fail OPEN when the cache is unavailable — these are demo
 * endpoints, and a broken cache must not take the page down with them. Model
 * buckets (`*.llm`) fail CLOSED: every caller answers a deny with its scripted
 * fallback, so the page stays up while paid model calls stay bounded. The
 * cache is in no flush group, so clearing caches during a demo does not reset
 * a visitor's budget.
 */
final readonly class RateLimiter implements SingletonInterface
{
    public const string CACHE = 'agentnexus';

    public const string MODEL_BUCKET_SUFFIX = '.llm';

    public const int SHARED_MODEL_LIMIT = 12;
    public const int SHARED_MODEL_WINDOW = 600;
    public const string MODEL_LIMIT_REASON = 'Live AI limit reached. Try again in 10 minutes.';

    /**
     * @param (\Closure(): int)|null $clock the current Unix time; tests pass their own
     */
    public function __construct(
        private CacheManager $cacheManager,
        private ?\Closure $clock = null,
        private LockFactory $locks = new LockFactory(),
    ) {}

    public function passes(ServerRequestInterface $request, string $bucket, int $limit, int $windowSeconds): bool
    {
        $ip = (string)($request->getServerParams()['REMOTE_ADDR'] ?? 'unknown');
        $client = sha1($ip);
        $model = str_ends_with($bucket, self::MODEL_BUCKET_SUFFIX);
        $key = 'rl_' . preg_replace('/[^a-z0-9_]/i', '_', $bucket) . '_' . $client;
        try {
            // A bounded number of locks covers all clients. Only the counter
            // update needs a lock, never the model call or the event stream.
            $lock = $this->locks->createLocker('agentnexus-rl-' . substr($client, 0, 2));
            if (!$lock->acquire()) {
                return !$model;
            }
            try {
                $cache = $this->cacheManager->getCache(self::CACHE);
                $now = $this->now();
                $counters = [$key => [$limit, $windowSeconds]];
                if ($model) {
                    $counters['rl_shared_model_' . $client] = [self::SHARED_MODEL_LIMIT, self::SHARED_MODEL_WINDOW];
                }
                $updates = [];
                foreach ($counters as $id => [$maximum, $seconds]) {
                    $entry = $cache->get($id);
                    $active = is_array($entry) && is_int($entry['endsAt'] ?? null) && $entry['endsAt'] > $now;
                    $endsAt = $active ? $entry['endsAt'] : $now + max(1, $seconds);
                    $count = $active && is_int($entry['count'] ?? null) ? $entry['count'] : 0;
                    if ($count >= $maximum) {
                        return false;
                    }
                    $updates[$id] = ['count' => $count + 1, 'endsAt' => $endsAt];
                }
                // Refused requests consume neither allowance.
                foreach ($updates as $id => $entry) {
                    $cache->set($id, $entry, [], $entry['endsAt'] - $now);
                    if ($model && $cache->get($id) !== $entry) {
                        return false;
                    }
                }
                return true;
            } finally {
                $lock->release();
            }
        } catch (\Throwable) {
            return !$model;
        }
    }

    private function now(): int
    {
        return $this->clock !== null ? ($this->clock)() : time();
    }
}
