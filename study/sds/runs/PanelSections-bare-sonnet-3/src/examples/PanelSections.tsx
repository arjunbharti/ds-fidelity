import { useMediaQuery } from "hooks";
import { Flex, FlexItem, Section } from "layout";
import { Image, Text, TextContentHeading, TextTitleHero } from "primitives";

const photo = (seed: string, w = 1200, h = 900) =>
  `https://picsum.photos/seed/${seed}/${w}/${h}`;

export function PanelSections() {
  const { isMobile } = useMediaQuery();
  const sectionPadding = isMobile ? "600" : "1600";
  const flexGap = isMobile ? "600" : "1200";

  return (
    <>
      <Section padding={sectionPadding} variant="brand">
        <Flex container>
          <Image
            src={photo("Mountain landscape", 2400, 960)}
            alt="Mountain landscape"
            size="fill"
            aspectRatio="fill"
            style={{ aspectRatio: "2.5 / 1" }}
          />
        </Flex>
      </Section>

      <Section padding={sectionPadding} variant="stroke">
        <Flex container type="half" wrap gap={flexGap} alignSecondary="center">
          <Image
            src={photo("Forest path")}
            alt="Forest path"
            size="fill"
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
            src={photo("City skyline")}
            alt="City skyline"
            size="fill"
            aspectRatio="4-3"
          />
        </Flex>
      </Section>

      <Section padding={sectionPadding} variant="stroke">
        <Flex container type="half" wrap gap={flexGap}>
          <Image
            src={photo("Desert dunes")}
            alt="Desert dunes"
            size="fill"
            aspectRatio="4-3"
          />
          <Image
            src={photo("Ocean waves")}
            alt="Ocean waves"
            size="fill"
            aspectRatio="4-3"
          />
        </Flex>
      </Section>

      <Section
        padding={isMobile ? "1600" : "4000"}
        variant="image"
        src={photo("hero", 2560, 800)}
      >
        <Flex container alignPrimary="center">
          <TextTitleHero className="text-align-center">
            Join us today.
          </TextTitleHero>
        </Flex>
      </Section>
    </>
  );
}
