import { ScrollView, View } from "react-native";
import { PageTitle, SectionTitle } from "@/components/ui/Heading";
import { PageWrapper } from "@/components/layout/page-wrapper";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Chip } from "@/components/ui/Chip";
import { Separator } from "@/components/ui/Separator";
import {
  BodyText,
  BodyLarge,
  BodySmall,
  Caption,
  Overline,
  MonoText,
  CurrencyText,
  CurrencyLarge,
  Heading1,
  Heading2,
  Heading3,
  Heading4,
  Heading5,
  Heading6,
} from "@/components/ui/Text";

export default function DesignSystemScreen() {
  return (
    <PageWrapper>
      <ScrollView>
        <PageTitle>Design System</PageTitle>

        <View style={{ gap: 16 }}>
          <View>
            <SectionTitle>Typography</SectionTitle>
            <View style={{ gap: 8 }}>
              <Heading1>Heading 1</Heading1>
              <Heading2>Heading 2</Heading2>
              <Heading3>Heading 3</Heading3>
              <Heading4>Heading 4</Heading4>
              <Heading5>Heading 5</Heading5>
              <Heading6>Heading 6</Heading6>
              <BodyLarge>Body Large</BodyLarge>
              <BodyText>Body Text</BodyText>
              <BodySmall>Body Small</BodySmall>
              <Caption>Caption</Caption>
              <Overline>Overline</Overline>
              <MonoText>Mono Text</MonoText>
              <CurrencyText>Currency Text</CurrencyText>
              <CurrencyLarge>Currency Large</CurrencyLarge>
            </View>
          </View>

          <View>
            <SectionTitle>Buttons</SectionTitle>
            <View style={{ gap: 8 }}>
              <Button title="Primary" onPress={() => {}} variant="primary" />
              <Button
                title="Secondary"
                onPress={() => {}}
                variant="secondary"
              />
              <Button title="Danger" onPress={() => {}} variant="danger" />
              <Button
                title="Primary Disabled"
                onPress={() => {}}
                variant="primary"
                disabled
              />
              <Button
                title="Small"
                onPress={() => {}}
                variant="primary"
                size="sm"
              />
              <Button
                title="Large"
                onPress={() => {}}
                variant="primary"
                size="lg"
              />
            </View>
          </View>

          <View>
            <SectionTitle>Cards</SectionTitle>
            <Card>
              <BodyText>This is a card.</BodyText>
            </Card>
          </View>

          <View>
            <SectionTitle>Chips</SectionTitle>
            <View style={{ flexDirection: "row", gap: 8 }}>
              <Chip label="Chip" />
              <Chip label="Active Chip" isActive />
            </View>
          </View>

          <View>
            <SectionTitle>Separator</SectionTitle>
            <Separator />
          </View>
        </View>
      </ScrollView>
    </PageWrapper>
  );
}
