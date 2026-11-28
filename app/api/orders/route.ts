
import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export const runtime = "nodejs";

export async function GET() {
  return NextResponse.json({
    success: true,
    message: "QIUIKS HERBALS Order API is working",
  });
}

export async function POST(request: Request) {
  try {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const secret = process.env.SUPABASE_SECRET_KEY;

    if (!url || !secret) {
      return NextResponse.json(
        { success: false, message: "Server configuration missing" },
        { status: 503 }
      );
    }

    const raw = await request.text();

    if (Buffer.byteLength(raw, "utf8") > 20000) {
      return NextResponse.json(
        { success: false, message: "Request too large" },
        { status: 413 }
      );
    }

    let body;

    try {
      body = JSON.parse(raw);
    } catch {
      return NextResponse.json(
        { success: false, message: "Invalid JSON" },
        { status: 400 }
      );
    }

    const { reference, customer, items } = body ?? {};

    if (
      typeof reference !== "string" ||
      !/^QIU-[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(reference) ||
      !customer ||
      typeof customer !== "object" ||
      Array.isArray(customer) ||
      !Array.isArray(items) ||
      items.length === 0 ||
      items.length > 50
    ) {
      return NextResponse.json(
        { success: false, message: "Invalid order details" },
        { status: 400 }
      );
    }

    const supabase = createClient(url, secret, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    });

    const { data, error } = await supabase.rpc(
      "create_website_order",
      {
        p_reference: reference,
        p_customer: customer,
        p_items: items,
      }
    );

    if (error) {
      console.error("Order RPC error:", error.code);

      return NextResponse.json(
        {
          success: false,
          message: "Unable to save order. Please contact us.",
        },
        { status: 422 }
      );
    }

    return NextResponse.json(data, { status: 201 });

  } catch {
    return NextResponse.json(
      {
        success: false,
        message: "Unexpected server error",
      },
      { status: 500 }
    );
  }
}
