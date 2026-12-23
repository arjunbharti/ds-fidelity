import { useMediaQuery } from "hooks";
import { IconShoppingBag } from "icons";
import { Flex, FlexItem, Section } from "layout";
import {
  Accordion,
  AccordionItem,
  Button,
  Image,
  ListBoxItem,
  SelectField,
  Tag,
  Text,
  TextList,
  TextListItem,
  TextPrice,
  TextHeading,
} from "primitives";

const colors = ["Black", "Gray", "Blue", "Red", "White"];
const quantities = ["1", "2", "3", "4", "5"];

export function ProductDetails() {
  const { isMobile } = useMediaQuery();
  const sectionPadding = isMobile ? "600" : "1600";
  return (
    <Section padding={sectionPadding}>
      <Flex
        container
        type="half"
        wrap={isMobile}
        gap="1200"
        alignSecondary="start"
      >
        <FlexItem size="half">
          <Image
            alt="Black ergonomic office chair"
            src="https://picsum.photos/seed/Modern%20office/1200/900"
            aspectRatio="4-3"
            size="fill"
          />
        </FlexItem>
        <FlexItem size="half">
          <Flex direction="column" gap="400" alignSecondary="stretch">
            <Flex gap="200" alignSecondary="center">
              <TextHeading>Ergonomic Office Chair</TextHeading>
              <Tag scheme="positive" variant="secondary">30% Off</Tag>
            </Flex>
            <TextPrice currency="$" price="129.99" />
            <Text>
              Experience all-day comfort with our Ergonomic Office Chair,
              featuring adjustable lumbar support, breathable mesh back, and
              smooth-rolling casters. Perfect for home or office use.
            </Text>
            <Flex gap="200" alignSecondary="end">
              <FlexItem size="fill">
                <SelectField label="Color" placeholder="Select color...">
                  {colors.map((c) => (
                    <ListBoxItem key={c} id={c}>
                      {c}
                    </ListBoxItem>
                  ))}
                </SelectField>
              </FlexItem>
              <FlexItem size="fill">
                <SelectField label="Quantity" placeholder="Select quantity...">
                  {quantities.map((q) => (
                    <ListBoxItem key={q} id={q}>
                      {q}
                    </ListBoxItem>
                  ))}
                </SelectField>
              </FlexItem>
              <Button variant="primary" onPress={() => {}}>
                Add
                <IconShoppingBag aria-hidden="true" />
              </Button>
            </Flex>
            <Accordion>
              <AccordionItem title="Product Details">
                <TextList>
                  <TextListItem>Adjustable height and tilt</TextListItem>
                  <TextListItem>Breathable mesh backrest</TextListItem>
                  <TextListItem>360° swivel base</TextListItem>
                  <TextListItem>Weight capacity: 250 lbs</TextListItem>
                  <TextListItem>Easy assembly required</TextListItem>
                </TextList>
              </AccordionItem>
            </Accordion>
          </Flex>
        </FlexItem>
      </Flex>
    </Section>
  );
}
