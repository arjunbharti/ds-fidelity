import { Hero, Panel } from "compositions";
import { useMediaQuery } from "hooks";
import { Flex, FlexItem, Section } from "layout";
import { Image, Text, TextContentHeading, TextContentTitle } from "primitives";

const photo = (seed: string, width: number, height: number) =>
  `https://picsum.photos/seed/${seed}/${width}/${height}`;

export function PanelSections() {
  const { isMobile } = useMediaQuery();
  const sectionPadding = isMobile ? "600" : "1600";
  const panelGap = isMobile ? "600" : "1200";

  return (
    <>
      <Section padding={sectionPadding} variant="brand">
        <Panel>
          <FlexItem size="full">
            <Image
              src={photo("mountain", 1200, 480)}
              alt="Mountain landscape"
              size="large"
              aspectRatio="fill"
            />
          </FlexItem>
        </Panel>
      </Section>

      <Section padding={sectionPadding} variant="subtle">
        <Panel type="half" gap={panelGap} alignSecondary="center">
          <FlexItem size="half">
            <Image
              src={photo("forest", 800, 600)}
              alt="Forest path"
              size="medium"
              aspectRatio="4-3"
            />
          </FlexItem>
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
        </Panel>
      </Section>

      <Section padding={sectionPadding} variant="neutral">
        <Panel type="half" gap={panelGap} alignSecondary="center">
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
                Cities are alive with energy, offering unique experiences at
                every corner. From art galleries to cozy cafes, there's always
                something new to explore and enjoy.
              </Text>
            </Flex>
          </FlexItem>
          <FlexItem size="half">
            <Image
              src={photo("city", 800, 600)}
              alt="City skyline"
              size="medium"
              aspectRatio="4-3"
            />
          </FlexItem>
        </Panel>
      </Section>

      <Section padding={sectionPadding} variant="stroke">
        <Panel type="half" gap={panelGap}>
          <FlexItem size="half">
            <Image
              src={photo("desert", 800, 600)}
              alt="Desert dunes"
              size="medium"
              aspectRatio="4-3"
            />
          </FlexItem>
          <FlexItem size="half">
            <Image
              src={photo("ocean", 800, 600)}
              alt="Ocean waves"
              size="medium"
              aspectRatio="4-3"
            />
          </FlexItem>
        </Panel>
      </Section>

      <Hero
        variant="image"
        src={photo("hero", 1920, 1080)}
        padding={isMobile ? "1600" : "4000"}
      >
        <TextContentTitle align="center" title="Join us today." />
      </Hero>
    </>
  );
}
