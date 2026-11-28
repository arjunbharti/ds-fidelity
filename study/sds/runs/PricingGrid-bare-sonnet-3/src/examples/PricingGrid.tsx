import {
  PricingCard,
  PricingCardSkeleton,
  pricingPlanToPricingCardProps,
} from "compositions";
import { usePricing, type PricingInterval } from "data";
import { useMediaQuery } from "hooks";
import { Flex, FlexItem, Section } from "layout";
import { TagButton } from "primitives";
import { useState } from "react";

export function PricingGrid() {
  const { isMobile } = useMediaQuery();
  const { monthlyPlans, annualPlans, currentPlan, isLoading, setCurrentPlan } =
    usePricing();
  const [interval, setInterval] = useState<PricingInterval>("month");
  const plans = interval === "month" ? monthlyPlans : annualPlans;

  return (
    <Section padding={isMobile ? "600" : "1600"} variant="stroke">
      <Flex container direction="column" gap="800" alignSecondary="center">
        <Flex gap="200" alignPrimary="center">
          <TagButton
            id="pricing-monthly"
            variant={interval === "month" ? "secondary" : "primary"}
            scheme={interval === "month" ? "brand" : "neutral"}
            onPress={() => setInterval("month")}
          >
            Monthly
          </TagButton>
          <TagButton
            id="pricing-yearly"
            variant={interval === "year" ? "secondary" : "primary"}
            scheme={interval === "year" ? "brand" : "neutral"}
            onPress={() => setInterval("year")}
          >
            Yearly
          </TagButton>
        </Flex>
        <Flex container wrap gap="600" type="third" alignPrimary="center">
          {isLoading
            ? [0, 1, 2].map((i) => (
                <FlexItem key={i} size="minor">
                  <PricingCardSkeleton size="large" />
                </FlexItem>
              ))
            : plans.map((plan, index) => (
                <FlexItem key={plan.id} size="minor">
                  <PricingCard
                    {...pricingPlanToPricingCardProps(
                      plan,
                      index,
                      currentPlan,
                      setCurrentPlan,
                    )}
                  />
                </FlexItem>
              ))}
        </Flex>
      </Flex>
    </Section>
  );
}
