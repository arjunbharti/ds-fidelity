import { useMediaQuery } from "hooks";
import { Flex, Section } from "layout";
import {
  Accordion,
  AccordionItem,
  Text,
  TextCode,
  TextHeading,
  TextLink,
  TextSubtitle,
} from "primitives";

export function FAQs() {
  const { isMobile } = useMediaQuery();
  const sectionPadding = isMobile ? "600" : "1600";

  return (
    <Section padding={sectionPadding} variant="subtle">
      <Flex
        container
        direction="column"
        alignPrimary="center"
        alignSecondary="center"
        gap="800"
      >
        <Flex direction="column" alignSecondary="center" gap="100">
          <TextHeading className="text-align-center">
            Frequently Asked Questions
          </TextHeading>
          <TextSubtitle className="text-align-center">
            Find answers to common questions about Simple Design System
          </TextSubtitle>
        </Flex>
        <div style={{ maxWidth: "50rem", width: "100%" }}>
          <Accordion>
            <AccordionItem title="What is Simple Design System (SDS)?">
              <Text>
                SDS is a React-based design system that provides accessible,
                production-ready UI components, design tokens, and Figma
                integration for demonstrating how to build consistent user
                interfaces efficiently.
              </Text>
            </AccordionItem>
            <AccordionItem title="How do I install SDS in my project?">
              <Text>
                It is not distributed yet, but you can use it directly, by
                cloning the repository at{" "}
                <TextLink href="https://github.com/figma/sds">
                  github.com/figma/sds
                </TextLink>
                . Refer to the documentation for setup instructions and usage
                examples.
              </Text>
            </AccordionItem>
            <AccordionItem title="Does SDS support dark mode?">
              <Text>
                Yes, SDS includes full support for light and dark modes using
                CSS custom properties. It automatically adapts to the user's
                system preferences.
              </Text>
            </AccordionItem>
            <AccordionItem title="Can I customize the design tokens?">
              <Text>
                Absolutely! All design tokens are defined as CSS variables in{" "}
                <TextCode>theme.css</TextCode>. You can override them in your
                application to match your brand.
              </Text>
            </AccordionItem>
            <AccordionItem title="Where can I find component documentation?">
              <Text>
                Comprehensive documentation and usage examples are available in
                the Storybook at{" "}
                <TextLink href="https://figma.github.io/sds/storybook">
                  figma.github.io/sds/storybook
                </TextLink>
                .
              </Text>
            </AccordionItem>
          </Accordion>
        </div>
      </Flex>
    </Section>
  );
}
