<?php

declare(strict_types=1);

namespace Webconsulting\AgentNexus\Tests\Unit\Agui\Agent;

use PHPUnit\Framework\Attributes\Test;
use TYPO3\TestingFramework\Core\Unit\UnitTestCase;
use Webconsulting\AgentNexus\Agui\Agent\Scenarios;

final class VisitorScenarioTest extends UnitTestCase
{
    #[Test]
    public function visitorTeamSizeControlsTheComparisonAndApprovalTogether(): void
    {
        $scenarios = new Scenarios();
        foreach (['1 seat' => 'Starter', 'team of 2' => 'Starter', '5 people' => 'Team', '12 editors' => 'Business', '15 users' => 'Business'] as $request => $expected) {
            $scenario = $scenarios->forVisitor('plan', $request);
            self::assertSame($expected, $scenario->activity['recommended'] ?? null);
            self::assertSame($expected, $scenario->toolArgs['plan']);
            self::assertSame($expected, $scenario->stateDelta[0]['value']);
            self::assertStringContainsString($expected, $scenario->approvalPrompt);
        }
        self::assertSame('support', $scenarios->forVisitor('plan', 'Book an introductory call')->id);
        self::assertSame('support', $scenarios->forVisitor('plan', 'A team of 16')->id);
        self::assertSame('Team', $scenarios->forVisitor('plan', 'under €50 a month')->toolArgs['plan']);
    }
}
