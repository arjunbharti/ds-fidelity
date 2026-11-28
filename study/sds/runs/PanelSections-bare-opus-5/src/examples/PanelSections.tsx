import { Hero, Panel } from "compositions";
import { useMediaQuery } from "hooks";
import { Flex, FlexItem, Section } from "layout";
import { Image, Text, TextContentHeading, TextTitleHero } from "primitives";

const photo = (seed: string) =>
  `https://picsum.photos/seed/${encodeURIComponent(seed)}/1200/900`;

function TextBlock({
  heading,
  subheading,
  paragraphs,
}: {
  heading: string;
  subheading: string;
  paragraphs: string[];
}) {
  return (
    <FlexItem size="half">
      <Flex direction="column" gap="600" alignSecondary="stretch">
        <TextContentHeading heading={heading} subheading={subheading} />
        {paragraphs.map((p) => (
          <Text key={p}>{p}</Text>
        ))}
      </Flex>
    </FlexItem>
  );
}

function HalfImage({ seed, alt }: { seed: string; alt: string }) {
  return (
    <FlexItem size="half">
      <Image src={photo(seed)} alt={alt} size="medium" aspectRatio="4-3" />
    </FlexItem>
  );
}

export function PanelSections() {
  const { isMobile } = useMediaQuery();
  const sectionPadding = isMobile ? "600" : "1600";
  const panelGap = isMobile ? "600" : "1200";

  return (
    <>
      <Section padding={sectionPadding} variant="brand">
        <Panel>
          <Image
            src={photo("Mountain landscape")}
            alt="Mountain landscape"
            size="large"
            aspectRatio="fill"
          />
        </Panel>
      </Section>

      <Section padding={sectionPadding}>
        <Panel type="half" gap={panelGap} alignSecondary="center">
          <HalfImage seed="Forest path" alt="Forest path" />
          <TextBlock
            heading="Explore Nature"
            subheading="Discover the outdoors"
            paragraphs={[
              "Experience the beauty of the world through breathtaking landscapes and serene environments.",
              "From tranquil forests to majestic mountains, immerse yourself in the wonders of nature. Whether you're seeking adventure or relaxation, the outdoors offers endless possibilities for exploration and inspiration.",
            ]}
          />
        </Panel>
      </Section>

      <Section padding={sectionPadding} variant="neutral">
        <Panel type="half" gap={panelGap} alignSecondary="center">
          <TextBlock
            heading="Urban Escapes"
            subheading="City adventures await"
            paragraphs={[
              "Dive into the vibrant life of the city. Discover hidden gems, bustling streets, and cultural landmarks.",
              "Cities are alive with energy, offering unique experiences at every corner. From art galleries to cozy cafes, there's always something new to explore and enjoy.",
            ]}
          />
          <HalfImage seed="City skyline" alt="City skyline" />
        </Panel>
      </Section>

      <Section padding={sectionPadding}>
        <Panel type="half" gap={panelGap}>
          <HalfImage seed="Desert dunes" alt="Desert dunes" />
          <HalfImage seed="Ocean waves" alt="Ocean waves" />
        </Panel>
      </Section>

      <Hero
        variant="image"
        src={photo("hero")}
        padding={isMobile ? "1600" : "4000"}
        style={{ borderTop: "var(--sds-size-stroke-border) solid var(--sds-color-border-default-default)" }}
      >
        <TextTitleHero className="text-align-center">Join us today.</TextTitleHero>
      </Hero>
    </>
  );
}
