import { Hero, Panel } from "compositions";
import { useMediaQuery } from "hooks";
import { Flex, FlexItem, Section } from "layout";
import {
  Image,
  Text,
  TextContentHeading,
  TextContentTitle,
} from "primitives";

const photo = (seed: string, width: number, height: number) =>
  `https://picsum.photos/seed/${seed}/${width}/${height}`;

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
    <Flex direction="column" gap="600">
      <TextContentHeading heading={heading} subheading={subheading} />
      {paragraphs.map((paragraph) => (
        <Text key={paragraph}>{paragraph}</Text>
      ))}
    </Flex>
  );
}

export function PanelSections() {
  const { isMobile } = useMediaQuery();
  const sectionPadding = isMobile ? "600" : "1600";
  const panelGap = isMobile ? "600" : "1200";

  return (
    <>
      <Section padding={sectionPadding} variant="brand">
        <Panel type="half" gap={panelGap}>
          <FlexItem size="full">
            <Image
              alt="Mountain landscape"
              src={photo("mountain", 1600, 640)}
              size="large"
              aspectRatio="fill"
            />
          </FlexItem>
        </Panel>
      </Section>

      <Section padding={sectionPadding}>
        <Panel type="half" gap={panelGap} alignSecondary="center">
          <Image
            alt="Forest path"
            src={photo("forest", 800, 600)}
            aspectRatio="4-3"
          />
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
          <Image
            alt="City skyline"
            src={photo("city", 800, 600)}
            aspectRatio="4-3"
          />
        </Panel>
      </Section>

      <Section padding={sectionPadding}>
        <Panel type="half" gap={panelGap}>
          <Image
            alt="Desert dunes"
            src={photo("desert", 800, 600)}
            aspectRatio="4-3"
          />
          <Image
            alt="Ocean waves"
            src={photo("ocean", 800, 600)}
            aspectRatio="4-3"
          />
        </Panel>
      </Section>

      <Hero
        variant="image"
        src={photo("hero", 1920, 1080)}
        padding={isMobile ? "1600" : "4000"}
      >
        <TextContentTitle align="center" title="Join us today." />
      </Hero>
    </>
  );
}
