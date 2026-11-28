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
  const { isMobile, isTablet } = useMediaQuery();
  const [interval, setInterval] = useState<"month" | "year">("month");
  const { monthlyPlans, annualPlans, currentPlan, isLoading, setCurrentPlan } =
    usePricing();
  const plans = interval === "month" ? monthlyPlans : annualPlans;
  const sectionPadding = isMobile ? "600" : "1600";

  return (
    <Section padding={sectionPadding} variant="stroke">
      <Flex container direction="column" alignSecondary="stretch" gap="1200">
        <Flex alignPrimary="center" gap="200">
          <TagButton
            variant={interval === "month" ? "secondary" : "primary"}
            scheme="neutral"
            onPress={() => setInterval("month")}
          >
            Monthly
          </TagButton>
          <TagButton
            variant={interval === "year" ? "secondary" : "primary"}
            scheme="neutral"
            onPress={() => setInterval("year")}
          >
            Yearly
          </TagButton>
        </Flex>
        <Flex type="third" wrap gap="600" alignSecondary="start">
          {isLoading
            ? [0, 1, 2].map((i) => (
                <FlexItem key={i} size={isTablet ? "half" : "minor"}>
                  <PricingCardSkeleton size="large" />
                </FlexItem>
              ))
            : plans.map((plan, index) => (
                <FlexItem key={plan.id} size={isTablet ? "half" : "minor"}>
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
