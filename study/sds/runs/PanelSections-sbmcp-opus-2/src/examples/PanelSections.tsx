import { Hero, Panel } from "compositions";
import { Flex, Section } from "layout";
import {
  Image,
  Text,
  TextContentHeading,
  TextContentTitle,
} from "primitives";

const photo = (seed: string, width = 1200, height = 900) =>
  `https://picsum.photos/seed/${encodeURIComponent(seed)}/${width}/${height}`;

function TextBlock({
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
  return (
    <>
      <Section padding="1600" variant="brand">
        <Panel>
          <Image
            src={photo("Mountain landscape", 1600, 640)}
            alt="Mountain landscape"
            size="large"
            aspectRatio="fill"
          />
        </Panel>
      </Section>

      <Section padding="1600">
        <Panel type="half" gap="1200" alignSecondary="center">
          <Image
            src={photo("Forest path")}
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

      <Section padding="1600" variant="neutral">
        <Panel type="half" gap="1200" alignSecondary="center">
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
            aspectRatio="4-3"
            size="fill"
          />
        </Panel>
      </Section>

      <Section padding="1600">
        <Panel type="half" gap="1200">
          <Image
            src={photo("Desert dunes")}
            alt="Desert dunes"
            aspectRatio="4-3"
            size="fill"
          />
          <Image
            src={photo("Ocean waves")}
            alt="Ocean waves"
            aspectRatio="4-3"
            size="fill"
          />
        </Panel>
      </Section>

      <Hero variant="image" src={photo("hero", 1920, 1080)} padding="4000">
        <TextContentTitle align="center" title="Join us today." />
      </Hero>
    </>
  );
}
