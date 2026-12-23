import { Hero } from "compositions";
import { useMediaQuery } from "hooks";
import { Flex, FlexItem, Section } from "layout";
import { Image, Text, TextContentHeading, TextTitleHero } from "primitives";

const photo = (seed: string, width = 1200, height = 900) =>
  `https://picsum.photos/seed/${seed}/${width}/${height}`;

export function PanelSections() {
  const { isMobile } = useMediaQuery();
  const padding = isMobile ? "600" : "1600";
  const direction = isMobile ? "column" : "row";

  return (
    <>
      <Section variant="brand" padding={padding}>
        <Flex container>
          <Image
            src={photo("mountain", 1600, 640)}
            alt="Mountain landscape"
            aspectRatio="fill"
            size="large"
          />
        </Flex>
      </Section>

      <Section padding={padding}>
        <Flex
          container
          direction={direction}
          type="half"
          gap="1200"
          alignSecondary="center"
        >
          <Image
            src={photo("forest")}
            alt="Forest path"
            aspectRatio="4-3"
            size="medium"
          />
          <FlexItem size="half">
          <Flex direction="column" gap="600">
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
          type="half"
          gap="1200"
          alignSecondary="center"
        >
          <FlexItem size="half">
          <Flex direction="column" gap="600">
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
          </FlexItem>
          <Image
            src={photo("city")}
            alt="City skyline"
            aspectRatio="4-3"
            size="medium"
          />
        </Flex>
      </Section>

      <Section variant="stroke" padding={padding}>
        <Flex container direction={direction} type="half" gap="1200">
          <Image
            src={photo("desert")}
            alt="Desert dunes"
            aspectRatio="4-3"
            size="medium"
          />
          <Image
            src={photo("ocean")}
            alt="Ocean waves"
            aspectRatio="4-3"
            size="medium"
          />
        </Flex>
      </Section>

      <Hero variant="image" src={photo("hero", 1600, 900)} padding="4000">
        <TextTitleHero>Join us today.</TextTitleHero>
      </Hero>
    </>
  );
}
