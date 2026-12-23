import { useMediaQuery } from "hooks";
import { Flex, Section } from "layout";
import {
  Image,
  Text,
  TextContentHeading,
  TextContentTitle,
} from "primitives";

const photo = (seed: string, w: number, h: number) =>
  `https://picsum.photos/seed/${seed}/${w}/${h}`;

export function PanelSections() {
  const { isMobile } = useMediaQuery();
  const direction = isMobile ? "column" : "row";
  const gap = isMobile ? "600" : "800";

  return (
    <>
      <Section variant="brand" padding="800">
        <Image
          alt="Mountain landscape"
          src={photo("mountain", 1200, 480)}
          size="fill"
          aspectRatio="fill"
        />
      </Section>

      <Section variant="subtle" padding="800">
        <Flex direction={direction} gap={gap} alignSecondary="center" type="half">
          <Image
            alt="Forest path"
            src={photo("forest", 800, 600)}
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

      <Section variant="neutral" padding="800">
        <Flex direction={direction} gap={gap} alignSecondary="center" type="half">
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
              Cities are alive with energy, offering unique experiences at
              every corner. From art galleries to cozy cafes, there's always
              something new to explore and enjoy.
            </Text>
          </Flex>
          <Image
            alt="City skyline"
            src={photo("city", 800, 600)}
            size="fill"
            aspectRatio="4-3"
          />
        </Flex>
      </Section>

      <Section variant="subtle" padding="800">
        <Flex direction={direction} gap={gap} type="half">
          <Image
            alt="Desert dunes"
            src={photo("desert", 800, 600)}
            size="fill"
            aspectRatio="4-3"
          />
          <Image
            alt="Ocean waves"
            src={photo("ocean", 800, 600)}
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
          <TextContentTitle align="center" title="Join us today." />
        </Flex>
      </Section>
    </>
  );
}
