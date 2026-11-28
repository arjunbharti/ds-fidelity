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
  const { monthlyPlans, annualPlans, currentPlan, isLoading, setCurrentPlan } =
    usePricing();
  const [interval, setInterval] = useState<"month" | "year">("month");
  const plans = interval === "month" ? monthlyPlans : annualPlans;

  return (
    <Section padding={isMobile ? "600" : "1600"}>
      <Flex
        container
        direction="column"
        alignPrimary="center"
        alignSecondary="stretch"
        gap={isMobile ? "600" : "1200"}
      >
        <Flex alignPrimary="center">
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
        </Flex>
        <Flex
          direction={isMobile ? "column" : "row"}
          gap={isMobile ? "400" : "1200"}
          type="third"
          alignSecondary="start"
        >
          {isLoading || plans.length === 0
            ? [0, 1, 2].map((i) => <PricingCardSkeleton key={i} size="large" />)
            : plans.map((plan, i) => (
                <PricingCard
                  key={plan.id}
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
