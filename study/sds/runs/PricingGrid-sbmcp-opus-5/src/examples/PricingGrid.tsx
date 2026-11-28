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

type Interval = "month" | "year";

export function PricingGrid() {
  const { isMobile } = useMediaQuery();
  const { monthlyPlans, annualPlans, currentPlan, isLoading, setCurrentPlan } =
    usePricing();
  const [interval, setInterval] = useState<Interval>("month");
  const plans = interval === "month" ? monthlyPlans : annualPlans;

  return (
    <Section padding={isMobile ? "600" : "1600"}>
      <Flex
        direction="column"
        container
        gap={isMobile ? "600" : "1200"}
        alignSecondary="center"
      >
        <Navigation direction="row">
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
        <Flex
          direction={isMobile ? "column" : "row"}
          gap={isMobile ? "600" : "1200"}
          type="third"
          alignSecondary="start"
        >
          {isLoading
            ? [0, 1, 2].map((i) => (
                <PricingCardSkeleton key={i} size="large" />
              ))
            : plans.map((plan, index) => (
                <PricingCard
                  key={plan.id}
                  size="large"
                  {...pricingPlanToPricingCardProps(
                    plan,
                    index,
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
