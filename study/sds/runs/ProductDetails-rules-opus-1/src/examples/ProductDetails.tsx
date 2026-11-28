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

const colors = ["Black", "Gray", "Blue", "Red", "White"];
const quantities = [1, 2, 3, 4, 5];
const productDetails = [
  "Adjustable height and tilt",
  "Breathable mesh backrest",
  "360° swivel base",
  "Weight capacity: 250 lbs",
  "Easy assembly required",
];

export function ProductDetails() {
  const { isMobile } = useMediaQuery();
  const sectionPadding = isMobile ? "600" : "1600";
  const flexGap = isMobile ? "600" : "1200";

  const handleAddToCart = () => {
    // No-op for now
  };

  return (
    <Section padding={sectionPadding} variant="subtle">
      <Flex
        container
        direction={isMobile ? "column" : "row"}
        type="half"
        gap={flexGap}
        alignSecondary="start"
      >
        <FlexItem size={isMobile ? "full" : "half"}>
          <Image
            src="https://picsum.photos/seed/Modern%20office/1200/900"
            alt="Black ergonomic office chair"
            aspectRatio="4-3"
            size="fill"
          />
        </FlexItem>
        <FlexItem size={isMobile ? "full" : "half"}>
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
            <Flex gap="200" alignSecondary="end" wrap={isMobile}>
              <FlexItem size="fill">
                <SelectField label="Color" placeholder="Select color...">
                  {colors.map((color) => (
                    <SelectItem key={color} id={color.toLowerCase()}>
                      {color}
                    </SelectItem>
                  ))}
                </SelectField>
              </FlexItem>
              <FlexItem size="fill">
                <SelectField label="Quantity" placeholder="Select quantity...">
                  {quantities.map((quantity) => (
                    <SelectItem key={quantity} id={String(quantity)}>
                      {String(quantity)}
                    </SelectItem>
                  ))}
                </SelectField>
              </FlexItem>
              <Button variant="primary" onPress={handleAddToCart}>
                Add <IconShoppingBag />
              </Button>
            </Flex>
            <Accordion>
              <AccordionItem title="Product Details">
                <TextList>
                  {productDetails.map((detail) => (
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
