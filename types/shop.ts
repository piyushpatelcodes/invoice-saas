
export type ShopResponse = {
  success: boolean;
  data: Shop;
  user: {
    _id: string;
    name: string;
    email: string;
    phone: string;
    role: string;
    joinedAt: string;
    lastLoginAt: string;
  };
};

export type Shop ={
 _id: string;
name:string;
phone:string;
email:string;
address:{
  addressLine1:string;
  addressLine2:string;
  city:string;
  state:string;
  postalCode:string;
  country:string;
}
currency:string;
timezone:string;
isActive:boolean;
updatedAt: string;
createdAt: string;


}

