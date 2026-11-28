import { useMediaQuery } from "hooks";
import { Flex, Section } from "layout";
import {
  Image,
  Text,
  TextContentHeading,
  TextContentTitle,
} from "primitives";

const photo = (seed: string, width: number, height: number) =>
  `https://picsum.photos/seed/${seed}/${width}/${height}`;

function TextPanel({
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
  const direction = isMobile ? "column" : "row";
  const gap = isMobile ? "600" : "1200";

  return (
    <>
      <Section padding={sectionPadding} variant="brand">
        <Flex container>
          <Image
            src={photo("mountain", 1200, 480)}
            alt="Mountain landscape"
            size="fill"
          />
        </Flex>
      </Section>

      <Section padding={sectionPadding}>
        <Flex
          container
          direction={direction}
          gap={gap}
          type="half"
          alignSecondary="center"
        >
          <Image
            src={photo("forest", 800, 600)}
            alt="Forest path"
            aspectRatio="4-3"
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
            src={photo("city", 800, 600)}
            alt="City skyline"
            aspectRatio="4-3"
          />
        </Flex>
      </Section>

      <Section padding={sectionPadding}>
        <Flex container direction={direction} gap={gap} type="half">
          <Image
            src={photo("desert", 800, 600)}
            alt="Desert dunes"
            aspectRatio="4-3"
          />
          <Image
            src={photo("ocean", 800, 600)}
            alt="Ocean waves"
            aspectRatio="4-3"
          />
        </Flex>
      </Section>

      <Section
        padding={isMobile ? "1600" : "4000"}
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
