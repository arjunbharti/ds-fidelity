import { Hero, Panel } from "compositions";
import { useMediaQuery } from "hooks";
import { Flex, FlexItem, Section } from "layout";
import {
  Image,
  Text,
  TextContentHeading,
  TextTitleHero,
  TextTitlePage,
} from "primitives";

const photo = (seed: string, width = 1200, height = 900) =>
  `https://picsum.photos/seed/${seed}/${width}/${height}`;

export function PanelSections() {
  const { isMobile } = useMediaQuery();
  const sectionPadding = isMobile ? "600" : "1600";
  const panelGap = isMobile ? "600" : "1200";
  const panelDirection = isMobile ? "column" : "row";

  return (
    <>
      <Section variant="brand" padding={sectionPadding}>
        <Panel>
          <Image
            src={photo("landscape", 1600, 640)}
            alt="Mountain landscape"
            size="large"
            aspectRatio="fill"
          />
        </Panel>
      </Section>

      <Section padding={sectionPadding}>
        <Panel
          type="half"
          direction={panelDirection}
          gap={panelGap}
          alignSecondary="center"
        >
          <Image
            src={photo("forest")}
            alt="Forest path"
            size="medium"
            aspectRatio="4-3"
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
        </Panel>
      </Section>

      <Section variant="neutral" padding={sectionPadding}>
        <Panel
          type="half"
          direction={panelDirection}
          gap={panelGap}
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
              Cities are alive with energy, offering unique experiences at
              every corner. From art galleries to cozy cafes, there's always
              something new to explore and enjoy.
            </Text>
          </Flex>
          </FlexItem>
          <Image
            src={photo("city")}
            alt="City skyline"
            size="medium"
            aspectRatio="4-3"
          />
        </Panel>
      </Section>

      <Section variant="stroke" padding={sectionPadding}>
        <Panel type="half" direction={panelDirection} gap={panelGap}>
          <Image
            src={photo("desert")}
            alt="Desert dunes"
            size="medium"
            aspectRatio="4-3"
          />
          <Image
            src={photo("ocean")}
            alt="Ocean waves"
            size="medium"
            aspectRatio="4-3"
          />
        </Panel>
      </Section>

      <Hero
        variant="image"
        src={photo("hero", 1600, 900)}
        padding={isMobile ? "1600" : "4000"}
      >
        {isMobile ? (
          <TextTitlePage className="text-align-center">
            Join us today.
          </TextTitlePage>
        ) : (
          <TextTitleHero className="text-align-center">
            Join us today.
          </TextTitleHero>
        )}
      </Hero>
    </>
  );
}
