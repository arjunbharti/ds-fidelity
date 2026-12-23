import { useMediaQuery } from "hooks";
import { Flex, Section } from "layout";
import {
  Accordion,
  AccordionItem,
  TextCode,
  TextHeading,
  TextLink,
  TextSubheading,
} from "primitives";
import "./faqs.css";

export function FAQs() {
  const { isMobile } = useMediaQuery();

  return (
    <Section variant="neutral" padding={isMobile ? "600" : "1600"}>
      <Flex
        container
        direction="column"
        alignPrimary="center"
        alignSecondary="center"
        gap={isMobile ? "600" : "800"}
      >
        <Flex direction="column" gap="100" className="faqs-heading">
          <TextHeading>Frequently Asked Questions</TextHeading>
          <TextSubheading>
            Find answers to common questions about Simple Design System
          </TextSubheading>
        </Flex>
        <div className="faqs-content">
          <Accordion>
            <AccordionItem id="what" title="What is Simple Design System (SDS)?">
              SDS is a React-based design system that provides accessible,
              production-ready UI components, design tokens, and Figma
              integration for demonstrating how to build consistent user
              interfaces efficiently.
            </AccordionItem>
            <AccordionItem
              id="install"
              title="How do I install SDS in my project?"
            >
              It is not distributed yet, but you can use it directly, by
              cloning the repository at{" "}
              <TextLink href="https://github.com/figma/sds">
                github.com/figma/sds
              </TextLink>
              . Refer to the documentation for setup instructions and usage
              examples.
            </AccordionItem>
            <AccordionItem id="dark-mode" title="Does SDS support dark mode?">
              Yes, SDS includes full support for light and dark modes using CSS
              custom properties. It automatically adapts to the user's system
              preferences.
            </AccordionItem>
            <AccordionItem
              id="tokens"
              title="Can I customize the design tokens?"
            >
              Absolutely! All design tokens are defined as CSS variables in{" "}
              <TextCode>theme.css</TextCode>. You can override them in your
              application to match your brand.
            </AccordionItem>
            <AccordionItem
              id="docs"
              title="Where can I find component documentation?"
            >
              Comprehensive documentation and usage examples are available in
              the Storybook at{" "}
              <TextLink href="https://figma.github.io/sds/storybook">
                figma.github.io/sds/storybook
              </TextLink>
              .
            </AccordionItem>
          </Accordion>
        </div>
      </Flex>
    </Section>
  );
}
