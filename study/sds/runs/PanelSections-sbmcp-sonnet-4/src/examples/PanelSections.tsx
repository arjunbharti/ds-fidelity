import { Flex, Section } from "layout";
import { Image, Text, TextContentHeading, TextTitleHero } from "primitives";

const photo = (seed: string, w: number, h: number) =>
  `https://picsum.photos/seed/${seed}/${w}/${h}`;

export function PanelSections() {
  return (
    <>
      <Section variant="brand" padding="1600">
        <Image
          src={photo("mountain", 1200, 500)}
          alt="Mountain landscape"
          size="fill"
          aspectRatio="16-9"
        />
      </Section>

      <Section padding="1600">
        <Flex
          container
          gap="1200"
          direction="row"
          type="half"
          alignSecondary="center"
        >
          <Image
            src={photo("forest", 800, 600)}
            alt="Forest path"
            size="fill"
            aspectRatio="4-3"
          />
          <Flex direction="column" gap="400">
            <TextContentHeading
              heading="Explore Nature"
              subheading="Discover the outdoors"
            />
            <Text>
              Experience the beauty of the world through breathtaking landscapes
              and serene environments.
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

      <Section variant="neutral" padding="1600">
        <Flex
          container
          gap="1200"
          direction="row"
          type="half"
          alignSecondary="center"
        >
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
              corner. From art galleries to cozy cafes, there's always something
              new to explore and enjoy.
            </Text>
          </Flex>
          <Image
            src={photo("city", 800, 600)}
            alt="City skyline"
            size="fill"
            aspectRatio="4-3"
          />
        </Flex>
      </Section>

      <Section padding="1600">
        <Flex container gap="1200" direction="row" type="half">
          <Image
            src={photo("desert", 800, 600)}
            alt="Desert dunes"
            size="fill"
            aspectRatio="4-3"
          />
          <Image
            src={photo("ocean", 800, 600)}
            alt="Ocean waves"
            size="fill"
            aspectRatio="4-3"
          />
        </Flex>
      </Section>

      <Section variant="image" src={photo("hero", 1600, 800)} padding="4000">
        <Flex
          container
          direction="column"
          alignPrimary="center"
          alignSecondary="center"
        >
          <TextTitleHero>Join us today.</TextTitleHero>
        </Flex>
      </Section>
    </>
  );
}
