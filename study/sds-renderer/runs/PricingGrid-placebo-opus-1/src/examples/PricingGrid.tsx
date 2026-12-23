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
  const [interval, setBillingInterval] = useState<"month" | "year">("month");
  const plans = interval === "month" ? monthlyPlans : annualPlans;

  return (
    <Section padding={isMobile ? "600" : "1600"} variant="stroke">
      <Flex
        container
        direction="column"
        gap={isMobile ? "600" : "1200"}
        alignSecondary="stretch"
      >
        <Flex alignPrimary="center">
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
        </Flex>
        <Flex
          direction={isMobile ? "column" : "row"}
          gap={isMobile ? "600" : "1200"}
          type="third"
          alignSecondary="stretch"
        >
          {isLoading
            ? [0, 1, 2].map((i) => (
                <PricingCardSkeleton key={i} size="large" />
              ))
            : plans.map((plan, index) => (
                <PricingCard
                  key={plan.id}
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
