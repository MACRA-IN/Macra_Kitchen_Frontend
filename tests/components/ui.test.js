import React from "react";
import renderer, { act } from "react-test-renderer";
import {
  Badge,
  Button,
  Card,
  Text,
  Input,
  Screen,
  Container,
  Stack,
  Row,
  HealthMeter,
  EmptyState,
  LoadingState,
} from "../../src/components/ui";

describe("UI Primitives Suite", () => {
  it("renders Badge component across variants", () => {
    let tree;
    act(() => {
      tree = renderer.create(<Badge variant="success">Active</Badge>);
    });
    expect(tree.toJSON()).toBeTruthy();
    expect(JSON.stringify(tree.toJSON())).toContain("Active");
  });

  it("renders Button component and triggers onPress", () => {
    const onPress = jest.fn();
    let tree;
    act(() => {
      tree = renderer.create(<Button title="Submit" onPress={onPress} />);
    });
    expect(tree.toJSON()).toBeTruthy();
    expect(JSON.stringify(tree.toJSON())).toContain("Submit");
    const pressable = tree.root.findByProps({ accessibilityRole: "button" });
    pressable.props.onPress();
    expect(onPress).toHaveBeenCalled();
  });

  it("renders Card with title and children", () => {
    let tree;
    act(() => {
      tree = renderer.create(
        <Card title="Card Title" subtitle="Subtitle">
          <Text>Content</Text>
        </Card>
      );
    });
    expect(JSON.stringify(tree.toJSON())).toContain("Card Title");
    expect(JSON.stringify(tree.toJSON())).toContain("Content");
  });

  it("renders Text primitive with typography variants", () => {
    let tree;
    act(() => {
      tree = renderer.create(<Text variant="h1">Header</Text>);
    });
    expect(JSON.stringify(tree.toJSON())).toContain("Header");
  });

  it("renders Input component with label and value", () => {
    const onChange = jest.fn();
    let tree;
    act(() => {
      tree = renderer.create(
        <Input label="Store Name" required value="BLR-01" onChangeText={onChange} />
      );
    });
    expect(JSON.stringify(tree.toJSON())).toContain("Store Name");
    expect(JSON.stringify(tree.toJSON())).toContain("BLR-01");
  });

  it("renders Layout Primitives (Screen, Container, Stack, Row)", () => {
    let tree;
    act(() => {
      tree = renderer.create(
        <Screen scrollable={false}>
          <Container>
            <Stack gap={10}>
              <Row>
                <Text>Row item</Text>
              </Row>
            </Stack>
          </Container>
        </Screen>
      );
    });
    expect(JSON.stringify(tree.toJSON())).toContain("Row item");
  });

  it("renders HealthMeter with percentage", () => {
    let tree;
    act(() => {
      tree = renderer.create(<HealthMeter percentage={85} label="Health" />);
    });
    expect(JSON.stringify(tree.toJSON())).toContain("85%");
    expect(JSON.stringify(tree.toJSON())).toContain("Health");
  });

  it("renders EmptyState and LoadingState", () => {
    let emptyTree;
    let loadingTree;
    act(() => {
      emptyTree = renderer.create(
        <EmptyState title="No items" subtitle="Add one" actionTitle="Add" onAction={() => {}} />
      );
      loadingTree = renderer.create(<LoadingState message="Loading..." />);
    });
    expect(JSON.stringify(emptyTree.toJSON())).toContain("No items");
    expect(JSON.stringify(loadingTree.toJSON())).toContain("Loading...");
  });
});
