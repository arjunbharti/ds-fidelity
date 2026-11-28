import { useMediaQuery } from "hooks";
import { IconShoppingBag } from "icons";
import { Flex, FlexItem, Section } from "layout";
import {
  Accordion,
  AccordionItem,
  Button,
  Image,
  SelectField,
  SelectItem,
  Tag,
  Text,
  TextList,
  TextListItem,
  TextPrice,
  TextSubheading,
} from "primitives";
import { useState } from "react";

const COLORS = ["Black", "Gray", "Blue", "Red", "White"];
const QUANTITIES = [1, 2, 3, 4, 5];
const DETAILS = [
  "Adjustable height and tilt",
  "Breathable mesh backrest",
  "360° swivel base",
  "Weight capacity: 250 lbs",
  "Easy assembly required",
];

export function ProductDetails() {
  const { isMobile } = useMediaQuery();
  const [color, setColor] = useState<string | number | null>(null);
  const [quantity, setQuantity] = useState<string | number | null>(null);
  const sectionPadding = isMobile ? "600" : "1600";

  const handleAdd = () => {
    // TODO: add to cart
  };

  return (
    <Section padding={sectionPadding} variant="neutral">
      <Flex container wrap gap="1200" alignPrimary="stretch">
        <FlexItem size="half">
          <Image
            src="https://picsum.photos/seed/Modern%20office/1200/900"
            alt="Black ergonomic office chair"
            aspectRatio="4-3"
            size="fill"
          />
        </FlexItem>
        <FlexItem size="half">
          <Flex direction="column" gap="400" alignSecondary="stretch">
            <Flex alignSecondary="center" gap="200" wrap>
              <TextSubheading elementType="h2">
                Ergonomic Office Chair
              </TextSubheading>
              <Tag scheme="positive">30% Off</Tag>
            </Flex>
            <TextPrice currency="$" price="129.99" />
            <Text>
              Experience all-day comfort with our Ergonomic Office Chair,
              featuring adjustable lumbar support, breathable mesh back, and
              smooth-rolling casters. Perfect for home or office use.
            </Text>
            <Flex alignSecondary="end" gap="200">
              <FlexItem size="fill">
                <SelectField
                  label="Color"
                  placeholder="Select color..."
                  selectedKey={color}
                  onSelectionChange={setColor}
                >
                  {COLORS.map((c) => (
                    <SelectItem key={c} id={c}>
                      {c}
                    </SelectItem>
                  ))}
                </SelectField>
              </FlexItem>
              <FlexItem size="fill">
                <SelectField
                  label="Quantity"
                  placeholder="Select quantity..."
                  selectedKey={quantity}
                  onSelectionChange={setQuantity}
                >
                  {QUANTITIES.map((q) => (
                    <SelectItem key={q} id={String(q)}>
                      {String(q)}
                    </SelectItem>
                  ))}
                </SelectField>
              </FlexItem>
              <Button variant="primary" onPress={handleAdd}>
                Add
                <IconShoppingBag aria-hidden="true" />
              </Button>
            </Flex>
            <Accordion>
              <AccordionItem title="Product Details">
                <TextList>
                  {DETAILS.map((d) => (
                    <TextListItem key={d}>{d}</TextListItem>
                  ))}
                </TextList>
              </AccordionItem>
            </Accordion>
          </Flex>
        </FlexItem>
      </Flex>
    </Section>
  );
}
