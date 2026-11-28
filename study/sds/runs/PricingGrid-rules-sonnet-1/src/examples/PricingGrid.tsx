import {
  PricingCard,
  PricingCardSkeleton,
  pricingPlanToPricingCardProps,
} from "compositions";
import { usePricing } from "data";
import { useMediaQuery } from "hooks";
import { Flex, FlexItem, Section } from "layout";
import { Navigation, NavigationPill } from "primitives";
import { useState } from "react";

export function PricingGrid() {
  const { isMobile, isTablet } = useMediaQuery();
  const { monthlyPlans, annualPlans, currentPlan, isLoading, setCurrentPlan } =
    usePricing();
  const [interval, setInterval] = useState<"month" | "year">("month");
  const plans = interval === "month" ? monthlyPlans : annualPlans;

  return (
    <Section padding={isMobile ? "600" : "800"} variant="stroke">
      <Flex direction="column" container gap={isMobile ? "600" : "1200"}>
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
          type="third"
          wrap
          gap={isMobile ? "600" : "1200"}
          alignSecondary="start"
        >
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
