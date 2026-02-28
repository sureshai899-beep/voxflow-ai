import { describe, it, expect, vi, beforeEach } from "vitest";
import { messagingService } from "../messaging";
import { supabase } from "../../utils/supabase";
import { DatabaseError } from "../../utils/errors";

vi.mock("../../utils/supabase", () => ({
    supabase: {
        from: vi.fn(() => ({
            select: vi.fn(() => ({
                eq: vi.fn(() => ({
                    order: vi.fn()
                }))
            })),
            insert: vi.fn(() => ({
                select: vi.fn(() => ({
                    single: vi.fn()
                }))
            }))
        })),
        isSupabaseConfigured: true
    },
    isSupabaseConfigured: true
}));

describe("MessagingService", () => {
    beforeEach(() => {
        vi.clearAllMocks();
        vi.useFakeTimers();
    });

    describe("getSMSHistory", () => {
        it("returns message logs from Supabase", async () => {
            const mockData = [{ id: "1", body: "hello" }];
            const mockOrder = vi.fn().mockResolvedValue({ data: mockData, error: null });
            const mockEq = vi.fn().mockReturnValue({ order: mockOrder });
            const mockSelect = vi.fn().mockReturnValue({ eq: mockEq });

            vi.mocked(supabase.from).mockReturnValue({ select: mockSelect } as any);

            const history = await messagingService.getSMSHistory("org-1");
            expect(history).toEqual(mockData);
        });

        it("throws DatabaseError if database call fails", async () => {
            vi.mocked(supabase.from).mockReturnValue({
                select: vi.fn().mockReturnValue({
                    eq: vi.fn().mockReturnValue({
                        order: vi.fn().mockResolvedValue({ data: null, error: { message: "Fail" } })
                    })
                })
            } as any);

            await expect(messagingService.getSMSHistory("org-1")).rejects.toThrow(DatabaseError);
        });
    });

    describe("sendSMS", () => {
        it("inserts record into sms_history when enabled", async () => {
            const mockMsg = { id: "msg-1", status: "delivered" };
            const mockSingle = vi.fn().mockResolvedValue({ data: mockMsg, error: null });
            const mockSelect = vi.fn().mockReturnValue({ single: mockSingle });
            const mockInsert = vi.fn().mockReturnValue({ select: mockSelect });

            vi.mocked(supabase.from).mockReturnValue({ insert: mockInsert } as any);

            const sendPromise = messagingService.sendSMS("org-1", "+123", "test body");

            await vi.advanceTimersByTimeAsync(800);
            const result = await sendPromise;

            expect(result).toEqual(mockMsg);
        });

        it("throws DatabaseError if insert fails", async () => {
            vi.mocked(supabase.from).mockReturnValue({
                insert: vi.fn().mockReturnValue({
                    select: vi.fn().mockReturnValue({
                        single: vi.fn().mockResolvedValue({ data: null, error: { message: "Failure" } })
                    })
                })
            } as any);

            const sendPromise = messagingService.sendSMS("org-1", "+123", "test");

            // Simultaneous await to catch the rejection as it happens
            await Promise.all([
                vi.advanceTimersByTimeAsync(800),
                expect(sendPromise).rejects.toThrow(DatabaseError)
            ]);
        });
    });

    describe("sendWhatsApp", () => {
        it("inserts record into whatsapp_history", async () => {
            const mockMsg = { id: "wa-1", status: "sent" };
            const mockSingle = vi.fn().mockResolvedValue({ data: mockMsg, error: null });
            const mockSelect = vi.fn().mockReturnValue({ single: mockSingle });
            const mockInsert = vi.fn().mockReturnValue({ select: mockSelect });

            vi.mocked(supabase.from).mockReturnValue({ insert: mockInsert } as any);

            const sendPromise = messagingService.sendWhatsApp("org-1", "+123", "wa body");
            await vi.advanceTimersByTimeAsync(800);
            const result = await sendPromise;

            expect(result).toEqual(mockMsg);
        });
    });
});
