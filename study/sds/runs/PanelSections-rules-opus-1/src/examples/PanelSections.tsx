import { Hero, Panel } from "compositions";
import { useMediaQuery } from "hooks";
import { Flex, FlexItem, Section } from "layout";
import { Image, Text, TextContentHeading, TextContentTitle } from "primitives";

const photo = (seed: string, width = 800, height = 600) =>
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
            src={photo("mountain", 1600, 640)}
            alt="Mountain landscape"
            size="large"
            aspectRatio="fill"
          />
        </Panel>
      </Section>

      <Section padding={sectionPadding}>
        <Panel
          type="half"
          direction={panelDirection}
          gap={panelGap}
          alignSecondary="center"
        >
          <FlexItem>
            <Image
              src={photo("forest")}
              alt="Forest path"
              size="fill"
              aspectRatio="4-3"
            />
          </FlexItem>
          <FlexItem>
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
          type="half"
          direction={isMobile ? "column-reverse" : "row"}
          gap={panelGap}
          alignSecondary="center"
        >
          <FlexItem>
            <TextBlock
              heading="Urban Escapes"
              subheading="City adventures await"
              paragraphs={[
                "Dive into the vibrant life of the city. Discover hidden gems, bustling streets, and cultural landmarks.",
                "Cities are alive with energy, offering unique experiences at every corner. From art galleries to cozy cafes, there's always something new to explore and enjoy.",
              ]}
            />
          </FlexItem>
          <FlexItem>
            <Image
              src={photo("city")}
              alt="City skyline"
              size="fill"
              aspectRatio="4-3"
            />
          </FlexItem>
        </Panel>
      </Section>

      <Section padding={sectionPadding}>
        <Panel type="half" direction={panelDirection} gap={panelGap}>
          <FlexItem>
            <Image
              src={photo("desert")}
              alt="Desert dunes"
              size="fill"
              aspectRatio="4-3"
            />
          </FlexItem>
          <FlexItem>
            <Image
              src={photo("ocean")}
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
        <TextContentTitle align="center" title="Join us today." />
      </Hero>
    </>
  );
}
