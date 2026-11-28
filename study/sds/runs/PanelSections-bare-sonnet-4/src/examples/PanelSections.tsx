import { useMediaQuery } from "hooks";
import { Flex, FlexItem, Section } from "layout";
import { Image, Text, TextContentHeading, TextTitleHero } from "primitives";

export function PanelSections() {
  const { isMobile } = useMediaQuery();
  const sectionPadding = isMobile ? "600" : "1600";
  const flexGap = isMobile ? "600" : "1200";

  return (
    <>
      <Section padding={sectionPadding} variant="brand">
        <Flex container>
          <div style={{ width: "100%", aspectRatio: "5 / 2" }}>
            <Image
              src="https://picsum.photos/seed/Mountain landscape/2000/800"
              alt="Mountain landscape"
              size="fill"
              aspectRatio="fill"
            />
          </div>
        </Flex>
      </Section>

      <Section padding={sectionPadding} variant="stroke">
        <Flex container type="half" wrap gap={flexGap} alignSecondary="center">
          <Image
            src="https://picsum.photos/seed/Forest path/1200/900"
            alt="Forest path"
            size="large"
            aspectRatio="4-3"
          />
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
        <Flex container type="half" wrap gap={flexGap} alignSecondary="center">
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
          <Image
            src="https://picsum.photos/seed/City skyline/1200/900"
            alt="City skyline"
            size="large"
            aspectRatio="4-3"
          />
        </Flex>
      </Section>

      <Section padding={sectionPadding} variant="stroke">
        <Flex container type="half" wrap gap={flexGap}>
          <Image
            src="https://picsum.photos/seed/Desert dunes/1200/900"
            alt="Desert dunes"
            size="large"
            aspectRatio="4-3"
          />
          <Image
            src="https://picsum.photos/seed/Ocean waves/1200/900"
            alt="Ocean waves"
            size="large"
            aspectRatio="4-3"
          />
        </Flex>
      </Section>

      <Section
        padding="4000"
        variant="image"
        src="https://picsum.photos/seed/hero/2000/1000"
      >
        <Flex container direction="column" alignSecondary="center">
          <TextTitleHero className="text-align-center">Join us today.</TextTitleHero>
        </Flex>
      </Section>
    </>
  );
}
