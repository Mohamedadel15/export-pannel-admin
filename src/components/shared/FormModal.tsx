"use client";

import { Formik, Form, Field } from "formik";
import * as Yup from "yup";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { ColumnDef } from "@/types";

interface FormModalProps<T> {
  open: boolean;
  onClose: () => void;
  onSubmit: (values: Partial<T>) => void;
  columns: ColumnDef<T>[];
  initialValues?: T;
  title?: string;
}

function buildSchema<T>(columns: ColumnDef<T>[]) {
  const shape: Record<string, Yup.AnySchema> = {};
  for (const col of columns) {
    if (col.type === "number") {
      shape[col.key] = Yup.number()
        .typeError("Must be a number")
        .required(`${col.label} is required`);
    } else if (col.type === "email") {
      shape[col.key] = Yup.string()
        .email("Invalid email")
        .required(`${col.label} is required`);
    } else {
      shape[col.key] = Yup.string().required(`${col.label} is required`);
    }
  }
  return Yup.object(shape);
}

function getDefaultValues<T>(columns: ColumnDef<T>[]): Record<string, string | number> {
  const values: Record<string, string | number> = {};
  for (const col of columns) {
    if (col.type === "number") {
      values[col.key] = "";
    } else if (col.type === "select" && col.options?.length) {
      values[col.key] = col.options[0];
    } else {
      values[col.key] = "";
    }
  }
  return values;
}

export function FormModal<T extends Record<string, unknown>>({
  open,
  onClose,
  onSubmit,
  columns,
  initialValues,
  title,
}: FormModalProps<T>) {
  const isEdit = !!initialValues;
  const schema = buildSchema(columns);

  const defaults = initialValues
    ? columns.reduce(
        (acc, col) => {
          acc[col.key] = initialValues[col.key] as string | number;
          return acc;
        },
        {} as Record<string, string | number>
      )
    : getDefaultValues(columns);

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-lg max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{title ?? (isEdit ? "Edit Entry" : "Add New Entry")}</DialogTitle>
        </DialogHeader>

        <Formik
          initialValues={defaults}
          validationSchema={schema}
          enableReinitialize
          onSubmit={(values, { setSubmitting }) => {
            onSubmit(values as Partial<T>);
            setSubmitting(false);
            onClose();
          }}
        >
          {({ errors, touched, setFieldValue, values }) => (
            <Form className="space-y-4 py-2">
              {columns.map((col) => (
                <div key={col.key} className="space-y-1.5">
                  <Label htmlFor={col.key}>{col.label}</Label>

                  {col.type === "select" && col.options ? (
                    <Select
                      value={String(values[col.key] ?? "")}
                      onValueChange={(v) => v && setFieldValue(col.key, v)}
                    >
                      <SelectTrigger
                        className={
                          errors[col.key] && touched[col.key]
                            ? "border-destructive"
                            : ""
                        }
                      >
                        <SelectValue placeholder={`Select ${col.label.toLowerCase()}`} />
                      </SelectTrigger>
                      <SelectContent>
                        {col.options.map((opt) => (
                          <SelectItem key={opt} value={opt}>
                            {opt}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  ) : (
                    <Field
                      as={Input}
                      id={col.key}
                      name={col.key}
                      type={col.type === "number" ? "number" : col.type === "date" ? "date" : col.type === "email" ? "email" : "text"}
                      placeholder={`Enter ${col.label.toLowerCase()}`}
                      className={
                        errors[col.key] && touched[col.key]
                          ? "border-destructive"
                          : ""
                      }
                    />
                  )}

                  {errors[col.key] && touched[col.key] && (
                    <p className="text-xs text-destructive">{errors[col.key] as string}</p>
                  )}
                </div>
              ))}

              <DialogFooter className="pt-4">
                <Button type="button" variant="outline" onClick={onClose}>
                  Cancel
                </Button>
                <Button type="submit">{isEdit ? "Save Changes" : "Add Entry"}</Button>
              </DialogFooter>
            </Form>
          )}
        </Formik>
      </DialogContent>
    </Dialog>
  );
}
