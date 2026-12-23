import { Hero, Panel } from "compositions";
import { useMediaQuery } from "hooks";
import { Flex, Section } from "layout";
import { Image, Text, TextContentHeading, TextContentTitle } from "primitives";

const photo = (seed: string, width: number, height: number) =>
  `https://picsum.photos/seed/${seed}/${width}/${height}`;

type TextBlockProps = {
  heading: string;
  subheading: string;
  paragraphs: string[];
};

function TextBlock({ heading, subheading, paragraphs }: TextBlockProps) {
  // Wrapped in a plain div: a nested Flex resets --flex-gap on itself, which
  // would break the parent Panel's half-column width calculation.
  return (
    <div>
      <Flex direction="column" gap="600">
        <TextContentHeading heading={heading} subheading={subheading} />
        {paragraphs.map((paragraph) => (
          <Text key={paragraph}>{paragraph}</Text>
        ))}
      </Flex>
    </div>
  );
}

export function PanelSections() {
  const { isMobile } = useMediaQuery();
  const padding = isMobile ? "600" : "1600";
  const gap = isMobile ? "600" : "1200";

  return (
    <>
      <Section padding={padding} variant="brand">
        <Panel>
          <Image
            src={photo("mountain", 1200, 480)}
            alt="Mountain landscape"
            size="large"
            aspectRatio="fill"
          />
        </Panel>
      </Section>

      <Section padding={padding}>
        <Panel type="half" gap={gap} alignSecondary="center">
          <Image
            src={photo("forest", 800, 600)}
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

      <Section padding={padding} variant="neutral">
        <Panel type="half" gap={gap} alignSecondary="center">
          <TextBlock
            heading="Urban Escapes"
            subheading="City adventures await"
            paragraphs={[
              "Dive into the vibrant life of the city. Discover hidden gems, bustling streets, and cultural landmarks.",
              "Cities are alive with energy, offering unique experiences at every corner. From art galleries to cozy cafes, there's always something new to explore and enjoy.",
            ]}
          />
          <Image
            src={photo("city", 800, 600)}
            alt="City skyline"
            size="medium"
            aspectRatio="4-3"
          />
        </Panel>
      </Section>

      <Section padding={padding} variant="stroke">
        <Panel type="half" gap={gap}>
          <Image
            src={photo("desert", 800, 600)}
            alt="Desert dunes"
            size="medium"
            aspectRatio="4-3"
          />
          <Image
            src={photo("ocean", 800, 600)}
            alt="Ocean waves"
            size="medium"
            aspectRatio="4-3"
          />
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
