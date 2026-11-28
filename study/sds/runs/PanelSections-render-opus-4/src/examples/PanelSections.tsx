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
import type { ReactNode } from "react";

const photo = (seed: string, width = 1200, height = 900) =>
  `https://picsum.photos/seed/${seed}/${width}/${height}`;

function TextBlock({
  heading,
  subheading,
  children,
}: {
  heading: string;
  subheading: string;
  children: ReactNode;
}) {
  return (
    <FlexItem size="half">
      <Flex direction="column" gap="600">
        <TextContentHeading heading={heading} subheading={subheading} />
        {children}
      </Flex>
    </FlexItem>
  );
}

export function PanelSections() {
  const { isMobile } = useMediaQuery();
  const padding = isMobile ? "600" : "1600";
  const gap = isMobile ? "600" : "1200";
  const direction = isMobile ? "column" : "row";

  return (
    <>
      <Section variant="brand" padding={padding}>
        <Panel direction="column" alignSecondary="stretch">
          <Image
            src={photo("mountain", 1600, 640)}
            alt="Mountain landscape"
            size="large"
            aspectRatio="fill"
          />
        </Panel>
      </Section>

      <Section padding={padding}>
        <Panel
          direction={direction}
          type="half"
          gap={gap}
          alignSecondary="center"
        >
          <Image src={photo("forest")} alt="Forest path" aspectRatio="4-3" size="medium" />
          <TextBlock heading="Explore Nature" subheading="Discover the outdoors">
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
          </TextBlock>
        </Panel>
      </Section>

      <Section variant="neutral" padding={padding}>
        <Panel
          direction={isMobile ? "column-reverse" : "row"}
          type="half"
          gap={gap}
          alignSecondary="center"
        >
          <TextBlock heading="Urban Escapes" subheading="City adventures await">
            <Text>
              Dive into the vibrant life of the city. Discover hidden gems,
              bustling streets, and cultural landmarks.
            </Text>
            <Text>
              Cities are alive with energy, offering unique experiences at
              every corner. From art galleries to cozy cafes, there's always
              something new to explore and enjoy.
            </Text>
          </TextBlock>
          <Image src={photo("city")} alt="City skyline" aspectRatio="4-3" size="medium" />
        </Panel>
      </Section>

      <Section variant="stroke" padding={padding}>
        <Panel direction={direction} type="half" gap={gap}>
          <Image src={photo("desert")} alt="Desert dunes" aspectRatio="4-3" size="medium" />
          <Image src={photo("ocean")} alt="Ocean waves" aspectRatio="4-3" size="medium" />
        </Panel>
      </Section>

      <Hero variant="image" src={photo("hero", 1920, 1080)} padding="4000">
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
