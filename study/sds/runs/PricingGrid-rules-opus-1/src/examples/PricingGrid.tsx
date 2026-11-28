import {
  PricingCard,
  PricingCardSkeleton,
  pricingPlanToPricingCardProps,
} from "compositions";
import { usePricing, type PricingInterval } from "data";
import { useMediaQuery } from "hooks";
import { Flex, Section } from "layout";
import { Navigation, NavigationPill } from "primitives";
import { useState } from "react";

export function PricingGrid() {
  const { isMobile } = useMediaQuery();
  const { monthlyPlans, annualPlans, currentPlan, setCurrentPlan, isLoading } =
    usePricing();
  const [interval, setBillingInterval] = useState<PricingInterval>("month");

  const plans = interval === "month" ? monthlyPlans : annualPlans;
  const sectionPadding = isMobile ? "600" : "1600";
  const gap = isMobile ? "600" : "1200";
  const size = isMobile ? "small" : "large";

  return (
    <Section padding={sectionPadding}>
      <Flex container direction="column" gap={gap} alignSecondary="center">
        <Navigation direction="row">
          <NavigationPill
            isSelected={interval === "month"}
            onPress={() => setBillingInterval("month")}
          >
            Monthly
          </NavigationPill>
          <NavigationPill
            isSelected={interval === "year"}
            onPress={() => setBillingInterval("year")}
          >
            Yearly
          </NavigationPill>
        </Navigation>
        <Flex
          direction={isMobile ? "column" : "row"}
          gap={gap}
          type="third"
          alignSecondary={isMobile ? "stretch" : "start"}
        >
          {isLoading
            ? [0, 1, 2].map((i) => <PricingCardSkeleton key={i} size={size} />)
            : plans.map((plan, i) => (
                <PricingCard
                  key={plan.id}
                  size={size}
                  {...pricingPlanToPricingCardProps(
                    plan,
                    i,
                    currentPlan,
                    setCurrentPlan,
                  )}
                />
              ))}
        </Flex>
      </Flex>
    </Section>
  );
}
