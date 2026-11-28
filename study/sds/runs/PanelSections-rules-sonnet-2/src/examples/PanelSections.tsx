import { useMediaQuery } from "hooks";
import { Flex, FlexItem, Section } from "layout";
import { Image, Text, TextContentHeading, TextContentTitle } from "primitives";

const photo = (seed: string, w = 800, h = 600) =>
  `https://picsum.photos/seed/${seed}/${w}/${h}`;

export function PanelSections() {
  const { isMobile } = useMediaQuery();
  const sectionPadding = isMobile ? "600" : "1600";
  const flexGap = isMobile ? "600" : "1200";
  const direction = isMobile ? "column" : "row";

  const natureText = (
    <FlexItem size="half">
      <Flex direction="column" gap="400" alignPrimary="center">
        <TextContentHeading
          heading="Explore Nature"
          subheading="Discover the outdoors"
        />
        <Text>
          Experience the beauty of the world through breathtaking landscapes and
          serene environments.
        </Text>
        <Text>
          From tranquil forests to majestic mountains, immerse yourself in the
          wonders of nature. Whether you're seeking adventure or relaxation, the
          outdoors offers endless possibilities for exploration and inspiration.
        </Text>
      </Flex>
    </FlexItem>
  );

  const cityText = (
    <FlexItem size="half">
      <Flex direction="column" gap="400" alignPrimary="center">
        <TextContentHeading
          heading="Urban Escapes"
          subheading="City adventures await"
        />
        <Text>
          Dive into the vibrant life of the city. Discover hidden gems, bustling
          streets, and cultural landmarks.
        </Text>
        <Text>
          Cities are alive with energy, offering unique experiences at every
          corner. From art galleries to cozy cafes, there's always something new
          to explore and enjoy.
        </Text>
      </Flex>
    </FlexItem>
  );

  return (
    <>
      <Section variant="brand" padding={sectionPadding}>
        <Flex container direction="column" alignSecondary="stretch">
          <Image
            alt="Mountain landscape"
            src={photo("mountain", 1600, 800)}
            aspectRatio="16-9"
            size="fill"
          />
        </Flex>
      </Section>

      <Section padding={sectionPadding}>
        <Flex
          container
          direction={direction}
          gap={flexGap}
          alignSecondary="center"
        >
          <FlexItem size="half">
            <Image
              alt="Forest path"
              src={photo("forest")}
              aspectRatio="4-3"
              size="fill"
            />
          </FlexItem>
          {natureText}
        </Flex>
      </Section>

      <Section variant="neutral" padding={sectionPadding}>
        <Flex
          container
          direction={direction}
          gap={flexGap}
          alignSecondary="center"
        >
          {cityText}
          <FlexItem size="half">
            <Image
              alt="City skyline"
              src={photo("city")}
              aspectRatio="4-3"
              size="fill"
            />
          </FlexItem>
        </Flex>
      </Section>

      <Section padding={sectionPadding}>
        <Flex container direction={direction} gap={flexGap}>
          <FlexItem size="half">
            <Image
              alt="Desert dunes"
              src={photo("desert")}
              aspectRatio="4-3"
              size="fill"
            />
          </FlexItem>
          <FlexItem size="half">
            <Image
              alt="Ocean waves"
              src={photo("ocean")}
              aspectRatio="4-3"
              size="fill"
            />
          </FlexItem>
        </Flex>
      </Section>

      <Section
        variant="image"
        src={photo("hero", 1600, 800)}
        padding={isMobile ? "1600" : "4000"}
      >
        <Flex container direction="column" alignPrimary="center">
          <TextContentTitle align="center" title="Join us today." />
        </Flex>
      </Section>
    </>
  );
}
