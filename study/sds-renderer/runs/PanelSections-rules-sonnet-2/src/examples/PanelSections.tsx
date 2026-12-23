import { Flex, Section } from "layout";
import { Image, Text, TextContentHeading, TextTitleHero } from "primitives";

const photo = (seed: string, w = 800, h = 600) =>
  `https://picsum.photos/seed/${seed}/${w}/${h}`;

export function PanelSections() {
  return (
    <>
      <Section variant="brand" paddingTop="800" paddingBottom="800">
        <Image
          alt="Mountain landscape"
          src={photo("mountain", 1200, 480)}
          size="fill"
          aspectRatio="fill"
        />
      </Section>

      <Section variant="subtle" paddingTop="800" paddingBottom="800">
        <Flex direction="row" gap="800" alignSecondary="center" type="half">
          <Image
            alt="Forest path"
            src={photo("forest")}
            size="fill"
            aspectRatio="4-3"
          />
          <Flex direction="column" gap="400">
            <TextContentHeading
              heading="Explore Nature"
              subheading="Discover the outdoors"
            />
            <Text>
              Experience the beauty of the world through breathtaking
              landscapes and serene environments.
            </Text>
            <Text>
              From tranquil forests to majestic mountains, immerse yourself in
              the wonders of nature. Whether you're seeking adventure or
              relaxation, the outdoors offers endless possibilities for
              exploration and inspiration.
            </Text>
          </Flex>
        </Flex>
      </Section>

      <Section variant="neutral" paddingTop="800" paddingBottom="800">
        <Flex direction="row" gap="800" alignSecondary="center" type="half">
          <Flex direction="column" gap="400">
            <TextContentHeading
              heading="Urban Escapes"
              subheading="City adventures await"
            />
            <Text>
              Dive into the vibrant life of the city. Discover hidden gems,
              bustling streets, and cultural landmarks.
            </Text>
            <Text>
              Cities are alive with energy, offering unique experiences at every
              corner. From art galleries to cozy cafes, there's always
              something new to explore and enjoy.
            </Text>
          </Flex>
          <Image
            alt="City skyline"
            src={photo("city")}
            size="fill"
            aspectRatio="4-3"
          />
        </Flex>
      </Section>

      <Section variant="subtle" paddingTop="800" paddingBottom="800">
        <Flex direction="row" gap="800" type="half">
          <Image
            alt="Desert dunes"
            src={photo("desert")}
            size="fill"
            aspectRatio="4-3"
          />
          <Image
            alt="Ocean waves"
            src={photo("ocean")}
            size="fill"
            aspectRatio="4-3"
          />
        </Flex>
      </Section>

      <Section variant="image" src={photo("hero", 1280, 720)} padding="4000">
        <Flex direction="column" alignPrimary="center" alignSecondary="center">
          <TextTitleHero>Join us today.</TextTitleHero>
        </Flex>
      </Section>
    </>
  );
}
