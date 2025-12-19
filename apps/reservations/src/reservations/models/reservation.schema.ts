import { Schema, SchemaFactory } from "@nestjs/mongoose";
import { Prop } from "@nestjs/mongoose";
import { AbstarctDocument } from "@app/common";
@Schema({ versionKey: false })

export class ReservationDocument extends AbstarctDocument {
    @Prop()
    timestamp: Date;

    @Prop()
    startDate: Date;

    @Prop()
    endDate: Date;

    @Prop()
    placeId: string;

    @Prop()
    userId: string;

    @Prop()
    invoiceId: string;

}

export const ReservationSchema = SchemaFactory.createForClass(ReservationDocument);