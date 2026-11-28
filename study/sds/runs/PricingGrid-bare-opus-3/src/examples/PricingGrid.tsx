import {
  PricingCard,
  PricingCardSkeleton,
  pricingPlanToPricingCardProps,
} from "compositions";
import { usePricing, type PricingInterval } from "data";
import { useMediaQuery } from "hooks";
import { Flex, FlexItem, Section } from "layout";
import { Navigation, NavigationPill } from "primitives";
import { useState } from "react";

const intervals: { label: string; value: PricingInterval }[] = [
  { label: "Monthly", value: "month" },
  { label: "Yearly", value: "year" },
];

export function PricingGrid() {
  const { isMobile, isTabletDown } = useMediaQuery();
  const { monthlyPlans, annualPlans, currentPlan, isLoading, setCurrentPlan } =
    usePricing();
  const [interval, setInterval] = useState<PricingInterval>("month");

  const plans = interval === "month" ? monthlyPlans : annualPlans;
  const sectionPadding = isMobile ? "600" : "1600";
  const flexGap = isMobile ? "600" : "1200";
  const itemSize = isTabletDown ? "full" : "minor";

  return (
    <Section padding={sectionPadding}>
      <Flex container direction="column" alignSecondary="center" gap={flexGap}>
        <Navigation direction="row">
          {intervals.map(({ label, value }) => (
            <NavigationPill
              key={value}
              isSelected={interval === value}
              onPress={() => setInterval(value)}
            >
              {label}
            </NavigationPill>
          ))}
        </Navigation>
        <Flex
          type="third"
          wrap={isTabletDown}
          gap={flexGap}
          alignPrimary="stretch"
          alignSecondary="start"
        >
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
