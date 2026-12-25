<?php

declare(strict_types=1);

namespace Webconsulting\AgentNexus\Tests\Unit\A2ui\Domain;

use PHPUnit\Framework\Attributes\Test;
use TYPO3\TestingFramework\Core\Unit\UnitTestCase;
use Webconsulting\AgentNexus\A2ui\Domain\Model\A2uiVersion;

final class A2uiVersionTest extends UnitTestCase
{
    #[Test]
    public function v09AndV091AreOneVersionOnTheWire(): void
    {
        self::assertSame(A2uiVersion::V0_9_1, A2uiVersion::fromWire('v0.9'));
        self::assertSame(A2uiVersion::V0_9_1, A2uiVersion::fromWire('v0.9.1'));
        self::assertSame(A2uiVersion::V1_0, A2uiVersion::fromWire('v1.0'));
        self::assertNull(A2uiVersion::fromWire('v0.8'));
        self::assertNull(A2uiVersion::fromWire('1.0'));
        self::assertNull(A2uiVersion::fromWire(null));
    }

    #[Test]
    public function theV091ProseSpellingOfTheCatalogueIdIsAccepted(): void
    {
        self::assertContains('https://a2ui.org/specification/v0_9_1/catalogs/basic/catalog.json', A2uiVersion::V0_9_1->catalogIds());
        self::assertSame([A2uiVersion::V1_0->catalogId()], A2uiVersion::V1_0->catalogIds());
    }
}
