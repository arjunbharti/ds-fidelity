import { Hero, Panel } from "compositions";
import { useMediaQuery } from "hooks";
import { Flex, FlexItem, Section } from "layout";
import { Image, Text, TextContentHeading, TextContentTitle } from "primitives";

const photo = (seed: string) => `https://picsum.photos/seed/${seed}/1200/900`;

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
        <Flex direction="column" gap="600">
          {paragraphs.map((p) => (
            <Text key={p}>{p}</Text>
          ))}
        </Flex>
      </Flex>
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

      <Section padding={sectionPadding} variant="stroke">
        <Panel type="half" gap={panelGap} alignSecondary="center">
          <Image
            src={photo("Forest path")}
            alt="Forest path"
            size="medium"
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
            src={photo("City skyline")}
            alt="City skyline"
            size="medium"
            aspectRatio="4-3"
          />
        </Panel>
      </Section>

      <Section padding={sectionPadding} variant="stroke">
        <Panel type="half" gap={panelGap}>
          <Image
            src={photo("Desert dunes")}
            alt="Desert dunes"
            size="medium"
            aspectRatio="4-3"
          />
          <Image
            src={photo("Ocean waves")}
            alt="Ocean waves"
            size="medium"
            aspectRatio="4-3"
          />
        </Panel>
      </Section>

      <Hero variant="image" src={photo("hero")} padding="4000">
        <TextContentTitle align="center" title="Join us today." />
      </Hero>
    </>
  );
}
