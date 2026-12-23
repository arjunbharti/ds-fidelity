import { Hero, Panel } from "compositions";
import { useMediaQuery } from "hooks";
import { Flex, FlexItem, Section } from "layout";
import { Image, Text, TextContentHeading, TextContentTitle } from "primitives";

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

function Photo({ seed, alt }: { seed: string; alt: string }) {
  return (
    <Image
      src={photo(seed, 800, 600)}
      alt={alt}
      aspectRatio="4-3"
      size="medium"
    />
  );
}

export function PanelSections() {
  const { isMobile } = useMediaQuery();
  const sectionPadding = isMobile ? "600" : "1600";
  const panelGap = isMobile ? "600" : "1200";
  const panelType = isMobile ? "auto" : "half";
  const panelDirection = isMobile ? "column" : "row";

  return (
    <>
      <Section variant="brand" padding={sectionPadding}>
        <Panel>
          <FlexItem size="full">
            <Image
              src={photo("mountain", 1600, 600)}
              alt="Mountain landscape"
              aspectRatio="fill"
              size="large"
            />
          </FlexItem>
        </Panel>
      </Section>

      <Section padding={sectionPadding}>
        <Panel
          type={panelType}
          direction={panelDirection}
          gap={panelGap}
          alignSecondary="center"
        >
          <FlexItem size="half">
            <Photo seed="forest" alt="Forest path" />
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
          type={panelType}
          direction={panelDirection}
          gap={panelGap}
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
            <Photo seed="city" alt="City skyline" />
          </FlexItem>
        </Panel>
      </Section>

      <Section variant="stroke" padding={sectionPadding}>
        <Panel type={panelType} direction={panelDirection} gap={panelGap}>
          <FlexItem size="half">
            <Photo seed="desert" alt="Desert dunes" />
          </FlexItem>
          <FlexItem size="half">
            <Photo seed="ocean" alt="Ocean waves" />
          </FlexItem>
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
