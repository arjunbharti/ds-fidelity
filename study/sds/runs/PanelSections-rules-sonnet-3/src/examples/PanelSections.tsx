import { useMediaQuery } from "hooks";
import { Flex, Section } from "layout";
import { Image, Text, TextContentHeading, TextContentTitle } from "primitives";

const photo = (seed: string) => `https://picsum.photos/seed/${seed}/1200/900`;

export function PanelSections() {
  const { isMobile } = useMediaQuery();
  const padding = isMobile ? "600" : "800";
  const gap = isMobile ? "600" : "800";
  const direction = isMobile ? "column" : "row";

  return (
    <>
      <Section variant="brand" padding={padding}>
        <Flex direction="column" container>
          <Image
            alt="Mountain landscape"
            src="https://picsum.photos/seed/mountain/1600/900"
            aspectRatio="16-9"
            size="fill"
          />
        </Flex>
      </Section>

      <Section variant="subtle" padding={padding}>
        <Flex
          container
          direction={direction}
          gap={gap}
          alignSecondary="center"
          type="half"
        >
          <Image
            alt="Forest path"
            src={photo("forest")}
            aspectRatio="4-3"
            size="fill"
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

      <Section variant="neutral" padding={padding}>
        <Flex
          container
          direction={direction}
          gap={gap}
          alignSecondary="center"
          type="half"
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
            alt="City skyline"
            src={photo("city")}
            aspectRatio="4-3"
            size="fill"
          />
        </Flex>
      </Section>

      <Section variant="subtle" padding={padding}>
        <Flex container direction={direction} gap={gap} type="half">
          <Image
            alt="Desert dunes"
            src={photo("desert")}
            aspectRatio="4-3"
            size="fill"
          />
          <Image
            alt="Ocean waves"
            src={photo("ocean")}
            aspectRatio="4-3"
            size="fill"
          />
        </Flex>
      </Section>

      <Section
        variant="image"
        src="https://picsum.photos/seed/hero/1600/900"
        padding="4000"
      >
        <Flex container direction="column" alignPrimary="center">
          <TextContentTitle align="center" title="Join us today." />
        </Flex>
      </Section>
    </>
  );
}
