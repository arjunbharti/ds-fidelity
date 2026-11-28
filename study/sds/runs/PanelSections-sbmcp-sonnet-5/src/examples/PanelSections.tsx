import { useMediaQuery } from "hooks";
import { Flex, FlexItem, Section } from "layout";
import { Image, Text, TextContentHeading, TextTitleHero } from "primitives";

const photo = (seed: string, w = 800, h = 600) =>
  `https://picsum.photos/seed/${seed}/${w}/${h}`;

export function PanelSections() {
  const { isMobile } = useMediaQuery();
  const padding = isMobile ? "600" : "800";
  const direction = isMobile ? "column" : "row";

  return (
    <>
      <Section variant="brand" padding={padding}>
        <Flex container direction="column">
          <Image
            src={photo("mountain", 1600, 800)}
            alt="Mountain landscape"
            size="fill"
            aspectRatio="16-9"
          />
        </Flex>
      </Section>

      <Section variant="subtle" padding={padding}>
        <Flex
          container
          direction={direction}
          gap="1200"
          alignSecondary="center"
          type="half"
        >
          <FlexItem size="half">
            <Image
              src={photo("forest")}
              alt="Forest path"
              size="fill"
              aspectRatio="4-3"
            />
          </FlexItem>
          <FlexItem size="half">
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
          </FlexItem>
        </Flex>
      </Section>

      <Section variant="neutral" padding={padding}>
        <Flex
          container
          direction={direction}
          gap="1200"
          alignSecondary="center"
          type="half"
        >
          <FlexItem size="half">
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
          </FlexItem>
          <FlexItem size="half">
            <Image
              src={photo("city")}
              alt="City skyline"
              size="fill"
              aspectRatio="4-3"
            />
          </FlexItem>
        </Flex>
      </Section>

      <Section variant="subtle" padding={padding}>
        <Flex container direction={direction} gap="1200" type="half">
          <FlexItem size="half">
            <Image
              src={photo("desert")}
              alt="Desert dunes"
              size="fill"
              aspectRatio="4-3"
            />
          </FlexItem>
          <FlexItem size="half">
            <Image
              src={photo("ocean")}
              alt="Ocean waves"
              size="fill"
              aspectRatio="4-3"
            />
          </FlexItem>
        </Flex>
      </Section>

      <Section
        variant="image"
        src={photo("hero", 1600, 900)}
        padding={isMobile ? "1600" : "4000"}
      >
        <Flex container direction="column" alignSecondary="center">
          <TextTitleHero>Join us today.</TextTitleHero>
        </Flex>
      </Section>
    </>
  );
}
