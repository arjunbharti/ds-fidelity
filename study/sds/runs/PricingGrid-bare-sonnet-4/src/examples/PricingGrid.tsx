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
  const itemSize = isMobile ? "full" : isTablet ? "half" : "minor";

  return (
    <Section padding={isMobile ? "600" : "1600"} variant="stroke">
      <Flex direction="column" alignSecondary="stretch" gap="1200">
        <Flex alignPrimary="center" gap="200">
          <TagButton
            id="pricing-monthly"
            scheme="neutral"
            variant={interval === "month" ? "secondary" : "primary"}
            style={interval === "month" ? undefined : { background: "none" }}
            onPress={() => setInterval("month")}
          >
            Monthly
          </TagButton>
          <TagButton
            id="pricing-yearly"
            scheme="neutral"
            variant={interval === "year" ? "secondary" : "primary"}
            style={interval === "year" ? undefined : { background: "none" }}
            onPress={() => setInterval("year")}
          >
            Yearly
          </TagButton>
        </Flex>
        <Flex type="third" wrap gap="1200" alignSecondary="stretch">
          {isLoading
            ? [0, 1, 2].map((i) => (
                <FlexItem key={i} size={itemSize}>
                  <PricingCardSkeleton size="large" />
                </FlexItem>
              ))
            : plans.map((plan, index) => (
                <FlexItem key={plan.id} size={itemSize}>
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
