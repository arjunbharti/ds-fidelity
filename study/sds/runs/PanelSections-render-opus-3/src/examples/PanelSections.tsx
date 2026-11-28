import { Hero, Panel } from "compositions";
import { useMediaQuery } from "hooks";
import { Flex, FlexItem, Section } from "layout";
import { Image, Text, TextContentHeading, TextTitleHero } from "primitives";

const photo = (seed: string, width: number, height: number) =>
  `https://picsum.photos/seed/${seed}/${width}/${height}`;

type TextBlockProps = {
  heading: string;
  subheading: string;
  paragraphs: string[];
};
function TextBlock({ heading, subheading, paragraphs }: TextBlockProps) {
  return (
    <FlexItem size="half">
      <Flex direction="column" gap="600">
        <TextContentHeading heading={heading} subheading={subheading} />
        {paragraphs.map((paragraph) => (
          <Text key={paragraph}>{paragraph}</Text>
        ))}
      </Flex>
    </FlexItem>
  );
}

export function PanelSections() {
  const { isMobile } = useMediaQuery();
  const sectionPadding = isMobile ? "600" : "1600";
  const panelGap = isMobile ? "600" : "1200";
  const panelDirection = isMobile ? "column" : "row";

  return (
    <>
      <Section variant="brand" padding={sectionPadding}>
        <Panel direction="column" alignSecondary="stretch">
          <Image
            alt="Mountain landscape"
            src={photo("mountain", 1200, 480)}
            size="large"
            aspectRatio="fill"
          />
        </Panel>
      </Section>

      <Section padding={sectionPadding}>
        <Panel
          direction={panelDirection}
          gap={panelGap}
          type="half"
          alignSecondary="center"
        >
          <Image
            alt="Forest path"
            src={photo("forest", 800, 600)}
            size="medium"
            aspectRatio="fill"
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

      <Section variant="neutral" padding={sectionPadding}>
        <Panel
          direction={isMobile ? "column-reverse" : "row"}
          gap={panelGap}
          type="half"
          alignSecondary="center"
        >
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
            size="medium"
            aspectRatio="fill"
          />
        </Panel>
      </Section>

      <Section variant="stroke" padding={sectionPadding}>
        <Panel direction={panelDirection} gap={panelGap} type="half">
          <Image
            alt="Desert dunes"
            src={photo("desert", 800, 600)}
            size="medium"
            aspectRatio="fill"
          />
          <Image
            alt="Ocean waves"
            src={photo("ocean", 800, 600)}
            size="medium"
            aspectRatio="fill"
          />
        </Panel>
      </Section>

      <Hero variant="image" src={photo("hero", 1600, 800)} padding="4000">
        <TextTitleHero>Join us today.</TextTitleHero>
      </Hero>
    </>
  );
}
