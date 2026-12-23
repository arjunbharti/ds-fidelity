import { Hero, Panel } from "compositions";
import { useMediaQuery } from "hooks";
import { Flex, FlexItem, Section } from "layout";
import { Image, Text, TextContentHeading, TextTitleHero } from "primitives";

const photo = (seed: string) => `https://picsum.photos/seed/${encodeURIComponent(seed)}/1200/900`;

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
  const padding = isMobile ? "600" : "1600";
  const gap = isMobile ? "600" : "1200";

  return (
    <>
      <Section variant="brand" padding={padding}>
        <Panel>
          <Image
            alt="Mountain landscape"
            src={photo("Mountain landscape")}
            size="large"
            aspectRatio="fill"
          />
        </Panel>
      </Section>

      <Section padding={padding}>
        <Panel type="half" gap={gap} alignSecondary="center">
          <FlexItem size="half">
            <Image
              alt="Forest path"
              src={photo("Forest path")}
              size="medium"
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

      <Section variant="neutral" padding={padding}>
        <Panel type="half" gap={gap} alignSecondary="center">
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
              alt="City skyline"
              src={photo("City skyline")}
              size="medium"
              aspectRatio="4-3"
            />
          </FlexItem>
        </Panel>
      </Section>

      <Section padding={padding}>
        <Panel type="half" gap={gap}>
          <FlexItem size="half">
            <Image
              alt="Desert dunes"
              src={photo("Desert dunes")}
              size="medium"
              aspectRatio="4-3"
            />
          </FlexItem>
          <FlexItem size="half">
            <Image
              alt="Ocean waves"
              src={photo("Ocean waves")}
              size="medium"
              aspectRatio="4-3"
            />
          </FlexItem>
        </Panel>
      </Section>

      <Hero
        variant="image"
        src={photo("hero")}
        padding={isMobile ? "1600" : "4000"}
      >
        <TextTitleHero>Join us today.</TextTitleHero>
      </Hero>
    </>
  );
}
