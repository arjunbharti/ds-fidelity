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
  TextHeading,
  TextList,
  TextListItem,
  TextPrice,
} from "primitives";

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

  const handleAddToCart = () => {
    // No-op for now: wire up to the cart once available.
  };

  return (
    <Section padding={isMobile ? "600" : "1600"}>
      <Flex
        container
        wrap={isMobile}
        direction={isMobile ? "column" : "row"}
        gap={isMobile ? "600" : "1200"}
        type="half"
      >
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
            <Flex direction="column" gap="200">
              <Flex gap="200" alignSecondary="center" wrap>
                <TextHeading>Ergonomic Office Chair</TextHeading>
                <Tag scheme="positive" variant="secondary">
                  30% Off
                </Tag>
              </Flex>
              <TextPrice currency="$" price="129.99" />
            </Flex>
            <Text>
              Experience all-day comfort with our Ergonomic Office Chair,
              featuring adjustable lumbar support, breathable mesh back, and
              smooth-rolling casters. Perfect for home or office use.
            </Text>
            <Flex gap="200" alignSecondary="end">
              <SelectField label="Color" placeholder="Select color...">
                {COLORS.map((color) => (
                  <SelectItem key={color} id={color}>
                    {color}
                  </SelectItem>
                ))}
              </SelectField>
              <SelectField label="Quantity" placeholder="Select quantity...">
                {QUANTITIES.map((quantity) => (
                  <SelectItem key={quantity} id={quantity}>
                    {String(quantity)}
                  </SelectItem>
                ))}
              </SelectField>
              <Button variant="primary" onPress={handleAddToCart}>
                Add
                <IconShoppingBag />
              </Button>
            </Flex>
            <Accordion>
              <AccordionItem title="Product Details">
                <TextList>
                  {DETAILS.map((detail) => (
                    <TextListItem key={detail}>{detail}</TextListItem>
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
