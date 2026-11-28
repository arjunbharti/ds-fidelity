import { useMediaQuery } from "hooks";
import { Flex, Section } from "layout";
import {
  Image,
  Text,
  TextContentHeading,
  TextContentTitle,
} from "primitives";

const photo = (seed: string, width = 800, height = 600) =>
  `https://picsum.photos/seed/${seed}/${width}/${height}`;

type TextPanelProps = {
  heading: string;
  subheading: string;
  paragraphs: string[];
};

function TextPanel({ heading, subheading, paragraphs }: TextPanelProps) {
  return (
    <Flex direction="column" gap="600">
      <TextContentHeading heading={heading} subheading={subheading} />
      <Flex direction="column" gap="600">
        {paragraphs.map((paragraph) => (
          <Text key={paragraph}>{paragraph}</Text>
        ))}
      </Flex>
    </Flex>
  );
}

export function PanelSections() {
  const { isMobile } = useMediaQuery();
  const sectionPadding = isMobile ? "600" : "1600";
  const rowDirection = isMobile ? "column" : "row";
  const gap = isMobile ? "600" : "1200";

  return (
    <>
      <Section padding={sectionPadding} variant="brand">
        <Flex container direction="column">
          <Image
            src={photo("mountain", 1200, 480)}
            alt="Mountain landscape"
            aspectRatio="fill"
            size="large"
          />
        </Flex>
      </Section>

      <Section padding={sectionPadding}>
        <Flex
          container
          direction={rowDirection}
          gap={gap}
          type="half"
          alignSecondary="center"
        >
          <Image
            src={photo("forest")}
            alt="Forest path"
            aspectRatio="4-3"
            size="fill"
          />
          <TextPanel
            heading="Explore Nature"
            subheading="Discover the outdoors"
            paragraphs={[
              "Experience the beauty of the world through breathtaking landscapes and serene environments.",
              "From tranquil forests to majestic mountains, immerse yourself in the wonders of nature. Whether you're seeking adventure or relaxation, the outdoors offers endless possibilities for exploration and inspiration.",
            ]}
          />
        </Flex>
      </Section>

      <Section padding={sectionPadding} variant="neutral">
        <Flex
          container
          direction={isMobile ? "column-reverse" : "row"}
          gap={gap}
          type="half"
          alignSecondary="center"
        >
          <TextPanel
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
        </Flex>
      </Section>

      <Section padding={sectionPadding}>
        <Flex container direction={rowDirection} gap={gap} type="half">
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
        </Flex>
      </Section>

      <Section
        padding="4000"
        variant="image"
        src={photo("hero", 1600, 900)}
      >
        <Flex container alignPrimary="center">
          <TextContentTitle align="center" title="Join us today." />
        </Flex>
      </Section>
    </>
  );
}
