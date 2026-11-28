import {
  PricingCard,
  PricingCardSkeleton,
  pricingPlanToPricingCardProps,
} from "compositions";
import { usePricing } from "data";
import { useMediaQuery } from "hooks";
import { Flex, FlexItem, Section } from "layout";
import { TagButton } from "primitives";
import { useState } from "react";

export function PricingGrid() {
  const { isMobile } = useMediaQuery();
  const { monthlyPlans, annualPlans, currentPlan, isLoading, setCurrentPlan } =
    usePricing();
  const [interval, setInterval] = useState<"month" | "year">("month");
  const plans = interval === "month" ? monthlyPlans : annualPlans;
  const sectionPadding = isMobile ? "600" : "1600";

  return (
    <Section padding={sectionPadding} variant="stroke">
      <Flex container direction="column" alignSecondary="stretch" gap="1200">
        <Flex alignPrimary="center" gap="200">
          <TagButton
            id="pricing-monthly"
            variant={interval === "month" ? "primary" : "secondary"}
            onPress={() => setInterval("month")}
          >
            Monthly
          </TagButton>
          <TagButton
            id="pricing-yearly"
            variant={interval === "year" ? "primary" : "secondary"}
            onPress={() => setInterval("year")}
          >
            Yearly
          </TagButton>
        </Flex>
        <Flex type="third" wrap gap="1200">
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
