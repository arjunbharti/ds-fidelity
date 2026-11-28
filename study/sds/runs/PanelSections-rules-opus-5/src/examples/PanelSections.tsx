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
  const panelDirection = isMobile ? "column" : "row";

  return (
    <>
      <Section variant="brand" padding={sectionPadding}>
        <Panel>
          <Image
            src={photo("mountain", 1600, 667)}
            alt="Mountain landscape"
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
          <FlexItem size="half">
            <Image
              src={photo("forest", 800, 600)}
              alt="Forest path"
              size="fill"
              aspectRatio="4-3"
            />
          </FlexItem>
          <FlexItem size="half">
            <TextBlock
              heading="Explore Nature"
              subheading="Discover the outdoors"
              paragraphs={[
                "Experience the beauty of the world through breathtaking landscapes and serene environments.",
                "From tranquil forests to majestic mountains, immerse yourself in the wonders of nature. Whether you're seeking adventure or relaxation, the outdoors offers endless possibilities for exploration and inspiration.",
              ]}
            />
          </FlexItem>
        </Panel>
      </Section>

      <Section variant="neutral" padding={sectionPadding}>
        <Panel
          direction={isMobile ? "column-reverse" : "row"}
          gap={panelGap}
          type="half"
          alignSecondary="center"
        >
          <FlexItem size="half">
            <TextBlock
              heading="Urban Escapes"
              subheading="City adventures await"
              paragraphs={[
                "Dive into the vibrant life of the city. Discover hidden gems, bustling streets, and cultural landmarks.",
                "Cities are alive with energy, offering unique experiences at every corner. From art galleries to cozy cafes, there's always something new to explore and enjoy.",
              ]}
            />
          </FlexItem>
          <FlexItem size="half">
            <Image
              src={photo("city", 800, 600)}
              alt="City skyline"
              size="fill"
              aspectRatio="4-3"
            />
          </FlexItem>
        </Panel>
      </Section>

      <Section padding={sectionPadding}>
        <Panel direction={panelDirection} gap={panelGap} type="half">
          <FlexItem size="half">
            <Image
              src={photo("desert", 800, 600)}
              alt="Desert dunes"
              size="fill"
              aspectRatio="4-3"
            />
          </FlexItem>
          <FlexItem size="half">
            <Image
              src={photo("ocean", 800, 600)}
              alt="Ocean waves"
              size="fill"
              aspectRatio="4-3"
            />
          </FlexItem>
        </Panel>
      </Section>

      <Hero
        variant="image"
        src={photo("hero", 1600, 900)}
        padding={isMobile ? "1600" : "4000"}
      >
        <TextTitleHero className="text-align-center">
          Join us today.
        </TextTitleHero>
      </Hero>
    </>
  );
}
