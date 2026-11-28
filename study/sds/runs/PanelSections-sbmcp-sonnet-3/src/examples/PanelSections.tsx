import { useMediaQuery } from "hooks";
import { Flex, FlexItem, Section } from "layout";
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
  const sectionPadding = isMobile ? "600" : "1600";
  const flexGap = isMobile ? "600" : "1200";
  const direction = isMobile ? "column" : "row";

  const forest = (
    <FlexItem size="half">
      <Image
        src={photo("forest", 800, 600)}
        alt="Forest path"
        aspectRatio="4-3"
        size="fill"
      />
    </FlexItem>
  );
  const city = (
    <FlexItem size="half">
      <Image
        src={photo("city", 800, 600)}
        alt="City skyline"
        aspectRatio="4-3"
        size="fill"
      />
    </FlexItem>
  );

  return (
    <>
      <Section padding={sectionPadding} variant="brand">
        <Flex container>
          <Image
            src={photo("mountain", 1600, 800)}
            alt="Mountain landscape"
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
          {forest}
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

      <Section padding={sectionPadding} variant="neutral">
        <Flex
          container
          direction={direction}
          gap={flexGap}
          alignSecondary="center"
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
          {city}
        </Flex>
      </Section>

      <Section padding={sectionPadding}>
        <Flex container direction={direction} gap={flexGap}>
          <FlexItem size="half">
            <Image
              src={photo("desert", 800, 600)}
              alt="Desert dunes"
              aspectRatio="4-3"
              size="fill"
            />
          </FlexItem>
          <FlexItem size="half">
            <Image
              src={photo("ocean", 800, 600)}
              alt="Ocean waves"
              aspectRatio="4-3"
              size="fill"
            />
          </FlexItem>
        </Flex>
      </Section>

      <Section
        variant="image"
        src={photo("hero", 1600, 900)}
        padding="4000"
      >
        <Flex container alignPrimary="center">
          <TextContentTitle align="center" title="Join us today." />
        </Flex>
      </Section>
    </>
  );
}
