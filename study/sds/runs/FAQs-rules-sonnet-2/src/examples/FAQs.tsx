import { useMediaQuery } from "hooks";
import { Flex, FlexItem, Section } from "layout";
import {
  Accordion,
  AccordionItem,
  Text,
  TextCode,
  TextContentHeading,
  TextLink,
} from "primitives";
import "./faqs.css";

export function FAQs() {
  const { isMobile } = useMediaQuery();

  return (
    <Section variant="neutral" padding={isMobile ? "600" : "1600"}>
      <Flex container direction="column" gap="800" alignSecondary="stretch">
        <FlexItem>
          <TextContentHeading
            align="center"
            heading="Frequently Asked Questions"
            subheading="Find answers to common questions about Simple Design System"
          />
        </FlexItem>
        <FlexItem>
          <Accordion className="faqs-list">
            <AccordionItem id="what" title="What is Simple Design System (SDS)?">
              <Text>
                SDS is a React-based design system that provides accessible,
                production-ready UI components, design tokens, and Figma
                integration for demonstrating how to build consistent user
                interfaces efficiently.
              </Text>
            </AccordionItem>
            <AccordionItem
              id="install"
              title="How do I install SDS in my project?"
            >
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
            <AccordionItem id="dark" title="Does SDS support dark mode?">
              <Text>
                Yes, SDS includes full support for light and dark modes using
                CSS custom properties. It automatically adapts to the
                user&apos;s system preferences.
              </Text>
            </AccordionItem>
            <AccordionItem
              id="tokens"
              title="Can I customize the design tokens?"
            >
              <Text>
                Absolutely! All design tokens are defined as CSS variables in{" "}
                <TextCode>theme.css</TextCode>. You can override them in your
                application to match your brand.
              </Text>
            </AccordionItem>
            <AccordionItem
              id="docs"
              title="Where can I find component documentation?"
            >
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
        </FlexItem>
      </Flex>
    </Section>
  );
}
