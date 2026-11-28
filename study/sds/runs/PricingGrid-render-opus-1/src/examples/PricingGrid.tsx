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

export function PricingGrid() {
  const { isMobile } = useMediaQuery();
  const { monthlyPlans, annualPlans, currentPlan, setCurrentPlan, isLoading } =
    usePricing();
  const [billing, setBilling] = useState<"month" | "year">("month");
  const plans = billing === "month" ? monthlyPlans : annualPlans;
  const padding = isMobile ? "600" : "1600";
  const gap = isMobile ? "600" : "1200";
  const size = isMobile ? "small" : "large";

  return (
    <Section padding={padding} variant="stroke">
      <Flex container direction="column" gap={gap} alignSecondary="stretch">
        <Flex alignPrimary="center">
          <Navigation direction="row">
            <NavigationPill
              isSelected={billing === "month"}
              onPress={() => setBilling("month")}
            >
              Monthly
            </NavigationPill>
            <NavigationPill
              isSelected={billing === "year"}
              onPress={() => setBilling("year")}
            >
              Yearly
            </NavigationPill>
          </Navigation>
        </Flex>
        <Flex
          direction={isMobile ? "column" : "row"}
          gap={gap}
          type="third"
          alignSecondary="stretch"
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
