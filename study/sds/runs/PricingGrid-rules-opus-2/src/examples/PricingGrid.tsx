import {
  PricingCard,
  PricingCardSkeleton,
  pricingPlanToPricingCardProps,
} from "compositions";
import { usePricing } from "data";
import { useMediaQuery } from "hooks";
import { Flex, Section } from "layout";
import { Navigation, NavigationPill } from "primitives";
import { useState } from "react";

type BillingInterval = "month" | "year";

export function PricingGrid() {
  const { monthlyPlans, annualPlans, currentPlan, setCurrentPlan, isLoading } =
    usePricing();
  const { isMobile } = useMediaQuery();
  const [interval, setInterval] = useState<BillingInterval>("month");

  const padding = isMobile ? "600" : "1200";
  const gap = isMobile ? "600" : "1200";
  const size = isMobile ? "small" : "large";
  const plans = interval === "month" ? monthlyPlans : annualPlans;

  return (
    <Section padding={padding}>
      <Flex container direction="column" gap={gap} alignSecondary="stretch">
        <Flex alignPrimary="center">
          <Navigation direction="row" aria-label="Billing interval">
            <NavigationPill
              isSelected={interval === "month"}
              onPress={() => setInterval("month")}
            >
              Monthly
            </NavigationPill>
            <NavigationPill
              isSelected={interval === "year"}
              onPress={() => setInterval("year")}
            >
              Yearly
            </NavigationPill>
          </Navigation>
        </Flex>
        <Flex
          direction={isMobile ? "column" : "row"}
          gap={gap}
          type="third"
          alignPrimary="center"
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
