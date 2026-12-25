<?php

declare(strict_types=1);

namespace Webconsulting\AgentNexus\Tests\Unit\Shared\Fixtures;

use Webconsulting\AgentNexus\Shared\Llm\LanguageModel;

/**
 * A language model test double that answers with fixed JSON or text, throws a
 * scripted failure, or reports itself unavailable. Tracks call count and the
 * output token budget passed to each request.
 */
final class ScriptedLanguageModel implements LanguageModel
{
    public private(set) int $calls = 0;

    /** @var list<int|null> */
    public private(set) array $maxTokens = [];

    /**
     * @param array<array-key, mixed>|null $jsonAnswer
     */
    private function __construct(
        private readonly bool $available = false,
        private readonly ?array $jsonAnswer = null,
        private readonly ?string $textAnswer = null,
        private readonly ?\Throwable $failure = null,
    ) {}

    public static function unavailable(): self
    {
        return new self();
    }

    /**
     * @param array<array-key, mixed>|\Throwable|null $answer
     */
    public static function json(array|\Throwable|null $answer): self
    {
        if ($answer === null) {
            return self::unavailable();
        }
        if ($answer instanceof \Throwable) {
            return new self(available: true, failure: $answer);
        }

        return new self(available: true, jsonAnswer: $answer);
    }

    public static function text(string $answer = '', ?\Throwable $failure = null): self
    {
        return new self(available: true, textAnswer: $answer, failure: $failure);
    }

    public function isAvailable(): bool
    {
        return $this->available;
    }

    public function getConnectionInfo(): ?array
    {
        return $this->available
            ? [
                'provider' => 'Test provider',
                'adapter' => 'test',
                'endpoint' => '',
                'model' => 'test-model',
                'modelId' => 'test-model',
                'priceInput' => '—',
                'priceOutput' => '—',
                'hasPricing' => false,
            ]
            : null;
    }

    public function completeJson(string $systemPrompt, string $userPrompt, ?string $model = null, ?int $maxTokens = null): array
    {
        if (!$this->available) {
            throw new \RuntimeException('No model.', 1758632100);
        }
        $this->calls++;
        $this->maxTokens[] = $maxTokens;
        if ($this->failure !== null) {
            throw $this->failure;
        }
        if ($this->jsonAnswer === null) {
            throw new \LogicException('No JSON answer scripted.', 1758709001);
        }
        $data = [];
        foreach ($this->jsonAnswer as $key => $value) {
            $data[(string)$key] = $value;
        }

        return ['data' => $data, 'promptTokens' => 100, 'completionTokens' => 50, 'cost' => 0.001, 'model' => $model ?? ''];
    }

    public function completeText(string $systemPrompt, string $userPrompt, ?string $model = null, ?int $maxTokens = null): array
    {
        if (!$this->available) {
            throw new \RuntimeException('No model.', 1758709002);
        }
        $this->calls++;
        $this->maxTokens[] = $maxTokens;
        if ($this->failure !== null) {
            throw $this->failure;
        }
        if ($this->textAnswer === null) {
            throw new \LogicException('No text answer scripted.', 1758632101);
        }

        return ['text' => $this->textAnswer, 'promptTokens' => 120, 'completionTokens' => 30, 'cost' => null, 'model' => 'test-model'];
    }

    public function streamText(string $systemPrompt, string $userPrompt, ?int $maxTokens = null): \Generator
    {
        throw new \LogicException('Streaming is not scripted.', 1758632102);
    }

    public function estimateCost(int $promptTokens, int $completionTokens): ?float
    {
        return null;
    }

    public function estimateTokens(string $text): int
    {
        return (int)ceil(mb_strlen($text) / 4);
    }
}
