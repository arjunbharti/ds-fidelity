import { Hero, Panel } from "compositions";
import { useMediaQuery } from "hooks";
import { Flex, Section } from "layout";
import { Image, Text, TextContentHeading, TextTitleHero } from "primitives";

const photo = (seed: string, width = 1200, height = 900) =>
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
        <Panel type="half" gap={panelGap} alignSecondary="center">
          <Image
            src={photo("forest")}
            alt="Forest path"
            aspectRatio="4-3"
            size="fill"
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
            src={photo("city")}
            alt="City skyline"
            aspectRatio="4-3"
            size="fill"
          />
        </Panel>
      </Section>

      <Section padding={sectionPadding}>
        <Panel type="half" gap={panelGap}>
          <Image
            src={photo("desert")}
            alt="Desert dunes"
            aspectRatio="4-3"
            size="fill"
          />
          <Image
            src={photo("ocean")}
            alt="Ocean waves"
            aspectRatio="4-3"
            size="fill"
          />
        </Panel>
      </Section>

      <Hero variant="image" src={photo("hero", 1920, 1080)} padding="4000">
        <TextTitleHero className="text-align-center">
          Join us today.
        </TextTitleHero>
      </Hero>
    </>
  );
}
